import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { BookingStatus, Prisma, Role } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service.js'
import { CreateBookingDto } from './dto/create-booking.dto.js'

const USER_SELECT = { id: true, name: true, email: true } as const
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// "2026-03-10" -> midnight UTC on that date, which is how a calendar date is stored
const toDate = (isoDate: string) => new Date(`${isoDate}T00:00:00.000Z`)

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('endTime must be after startTime')
    }
    this.assertNotInThePast(dto.date)

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } })
    if (!space) throw new NotFoundException(`Space ${dto.spaceId} not found`)

    const date = toDate(dto.date)

    try {
      // The check and the save run in ONE serializable transaction. Without it,
      // two people booking the same slot at the same instant could both pass
      // the check before either one saves. With it, the database lets only one
      // of them through.
      return await this.prisma.$transaction(
        async (tx) => {
          // Two time ranges overlap when the existing one starts before the new
          // one ends AND ends after the new one starts.
          const conflict = await tx.booking.findFirst({
            where: {
              spaceId: dto.spaceId,
              date,
              status: BookingStatus.CONFIRMED,
              startTime: { lt: dto.endTime },
              endTime: { gt: dto.startTime },
            },
          })
          if (conflict) {
            throw new ConflictException('This space is already booked for that time')
          }

          return tx.booking.create({
            data: {
              userId,
              spaceId: dto.spaceId,
              date,
              startTime: dto.startTime,
              endTime: dto.endTime,
            },
            include: { space: true },
          })
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      )
    } catch (e) {
      // Postgres aborted one of two simultaneous bookings for the same slot
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2034') {
        throw new ConflictException('That slot was just taken by someone else. Please try again.')
      }
      throw e
    }
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
    })
  }

  // Librarian view: every booking, with optional filters
  async findAll(
    filters: { status?: BookingStatus; spaceId?: number; date?: string },
    page = 1,
    limit = 20,
  ) {
    if (filters.date && !DATE_PATTERN.test(filters.date)) {
      throw new BadRequestException('date must be in YYYY-MM-DD format')
    }

    const currentPage = Math.max(page, 1)
    const take = Math.min(Math.max(limit, 1), 100)

    const where: Prisma.BookingWhereInput = {}
    if (filters.status) where.status = filters.status
    if (filters.spaceId !== undefined) where.spaceId = filters.spaceId
    if (filters.date) where.date = toDate(filters.date)

    const [data, total] = await this.prisma.$transaction([
      this.prisma.booking.findMany({
        where,
        include: { space: true, user: { select: USER_SELECT } },
        orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
        skip: (currentPage - 1) * take,
        take,
      }),
      this.prisma.booking.count({ where }),
    ])

    return {
      data,
      meta: { total, page: currentPage, limit: take, totalPages: Math.ceil(total / take) },
    }
  }

  // The person who booked can cancel; so can any librarian
  async cancel(userId: number, role: Role, id: number) {
    const booking = await this.prisma.booking.findUnique({ where: { id } })
    if (!booking) throw new NotFoundException(`Booking ${id} not found`)

    if (role !== Role.LIBRARIAN && booking.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own bookings')
    }
    if (booking.status === BookingStatus.CANCELLED) {
      throw new ConflictException('This booking is already cancelled')
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: { space: true },
    })
  }

  // Bookings in the past make no sense. Yesterday (UTC) is still allowed so that
  // people in time zones behind UTC aren't rejected just after their midnight.
  private assertNotInThePast(isoDate: string) {
    const yesterday = new Date()
    yesterday.setUTCDate(yesterday.getUTCDate() - 1)
    if (isoDate < yesterday.toISOString().slice(0, 10)) {
      throw new BadRequestException('You cannot book a date that has already passed')
    }
  }
}
