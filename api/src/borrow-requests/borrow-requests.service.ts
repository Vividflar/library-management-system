import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { BorrowStatus, Prisma } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service.js'
import { calculateFine, DEFAULT_FINE_RATE_PER_DAY } from './fine-calculator.js'
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js'
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js'

export const LOAN_PERIOD_DAYS = 14

// A patron can only have one live request per book
const ACTIVE_STATUSES: BorrowStatus[] = [
  BorrowStatus.REQUESTED,
  BorrowStatus.APPROVED,
  BorrowStatus.BORROWED,
  BorrowStatus.OVERDUE,
]

// Which status a request may move to from each status. RETURNED and
// CANCELLED are final, so nothing can be changed after them.
const ALLOWED_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  [BorrowStatus.REQUESTED]: [BorrowStatus.APPROVED, BorrowStatus.CANCELLED],
  [BorrowStatus.APPROVED]: [BorrowStatus.BORROWED, BorrowStatus.CANCELLED],
  [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED, BorrowStatus.OVERDUE],
  [BorrowStatus.OVERDUE]: [BorrowStatus.RETURNED],
  [BorrowStatus.RETURNED]: [],
  [BorrowStatus.CANCELLED]: [],
}

const USER_SELECT = { id: true, name: true, email: true } as const

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } })
    if (!book) throw new NotFoundException(`Book ${dto.bookId} not found`)

    const existing = await this.prisma.borrowRequest.findFirst({
      where: { userId, bookId: book.id, status: { in: ACTIVE_STATUSES } },
    })
    if (existing) {
      throw new ConflictException('You already have an active request for this book')
    }

    const created = await this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        // Snapshot: copied now so this record stays accurate if the book is edited later
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    })
    return this.withOverdueInfo(created)
  }

  async findMine(userId: number) {
    const requests = await this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    })
    return requests.map((r) => this.withOverdueInfo(r))
  }

  // Librarian view: everyone's requests, optionally filtered by status
  async findAll(status?: BorrowStatus, page = 1, limit = 20) {
    const currentPage = Math.max(page, 1)
    const take = Math.min(Math.max(limit, 1), 100)
    const where: Prisma.BorrowRequestWhereInput = status ? { status } : {}

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.borrowRequest.findMany({
        where,
        include: { user: { select: USER_SELECT } },
        orderBy: { requestDate: 'desc' },
        skip: (currentPage - 1) * take,
        take,
      }),
      this.prisma.borrowRequest.count({ where }),
    ])

    return {
      data: rows.map((r) => this.withOverdueInfo(r)),
      meta: { total, page: currentPage, limit: take, totalPages: Math.ceil(total / take) },
    }
  }

  // Librarian: move a request along its lifecycle
  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } })
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`)

    const next = dto.status
    if (!ALLOWED_TRANSITIONS[request.status].includes(next)) {
      throw new ConflictException(`A ${request.status} request cannot be changed to ${next}`)
    }
    if (dto.dueDate && next !== BorrowStatus.BORROWED) {
      throw new BadRequestException('dueDate can only be set when marking a request BORROWED')
    }

    const now = new Date()
    const data: Prisma.BorrowRequestUpdateManyMutationInput = { status: next }

    if (next === BorrowStatus.BORROWED) {
      data.dueDate = dto.dueDate ? endOfDayUtc(dto.dueDate) : addDays(now, LOAN_PERIOD_DAYS)
    }
    if (next === BorrowStatus.RETURNED) {
      // Always worked out here, from the stored due date and the server's clock
      data.returnDate = now
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, now, DEFAULT_FINE_RATE_PER_DAY)
        : 0
    }

    // All the changes happen in one transaction: if any step fails, none are kept
    const updated = await this.prisma.$transaction(async (tx) => {
      // Claim the request. This only succeeds if it is still in the status we
      // checked above, so two librarians can't both act on the same request.
      const claimed = await tx.borrowRequest.updateMany({
        where: { id, status: request.status },
        data,
      })
      if (claimed.count === 0) {
        throw new ConflictException(
          'This request was just changed by someone else. Refresh and try again.',
        )
      }

      if (next === BorrowStatus.BORROWED) {
        // Take one copy off the shelf, but only if one is left
        const stock = await tx.book.updateMany({
          where: { id: request.bookId, availableCopies: { gt: 0 } },
          data: { availableCopies: { decrement: 1 } },
        })
        if (stock.count === 0) {
          throw new ConflictException('No copies of this book are available to lend right now')
        }
      }

      if (next === BorrowStatus.RETURNED) {
        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        })
      }

      return tx.borrowRequest.findUniqueOrThrow({
        where: { id },
        include: { user: { select: USER_SELECT } },
      })
    })

    return this.withOverdueInfo(updated)
  }

  // Patron: withdraw their own request before the book has been handed over
  async cancelOwn(userId: number, id: number) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } })
    // Someone else's request looks the same as one that doesn't exist
    if (!request || request.userId !== userId) {
      throw new NotFoundException(`Borrow request ${id} not found`)
    }

    const cancellable: BorrowStatus[] = [BorrowStatus.REQUESTED, BorrowStatus.APPROVED]
    if (!cancellable.includes(request.status)) {
      throw new ConflictException('Only requests that have not been borrowed yet can be cancelled')
    }

    const claimed = await this.prisma.borrowRequest.updateMany({
      where: { id, status: request.status },
      data: { status: BorrowStatus.CANCELLED },
    })
    if (claimed.count === 0) {
      throw new ConflictException('This request was just changed. Refresh and try again.')
    }

    const updated = await this.prisma.borrowRequest.findUniqueOrThrow({ where: { id } })
    return this.withOverdueInfo(updated)
  }

  // Adds two computed fields (not stored): whether the book is past due, and
  // the fine it would cost if returned right now.
  private withOverdueInfo<T extends { status: BorrowStatus; dueDate: Date | null }>(request: T) {
    const open =
      request.status === BorrowStatus.BORROWED || request.status === BorrowStatus.OVERDUE
    const now = new Date()
    const pastDue = open && request.dueDate !== null && request.dueDate < now
    const projectedFine = pastDue && request.dueDate ? calculateFine(request.dueDate, now) : 0
    return { ...request, isOverdue: pastDue, projectedFine }
  }
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000)
}

// A due date of 2026-03-10 means the book is due by the END of that day
function endOfDayUtc(isoDate: string): Date {
  return new Date(`${isoDate}T23:59:59.999Z`)
}
