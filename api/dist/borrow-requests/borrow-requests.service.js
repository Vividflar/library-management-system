var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { calculateFine, DEFAULT_FINE_RATE_PER_DAY } from './fine-calculator.js';
export const LOAN_PERIOD_DAYS = 14;
const ACTIVE_STATUSES = [
    BorrowStatus.REQUESTED,
    BorrowStatus.APPROVED,
    BorrowStatus.BORROWED,
    BorrowStatus.OVERDUE,
];
const ALLOWED_TRANSITIONS = {
    [BorrowStatus.REQUESTED]: [BorrowStatus.APPROVED, BorrowStatus.CANCELLED],
    [BorrowStatus.APPROVED]: [BorrowStatus.BORROWED, BorrowStatus.CANCELLED],
    [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED, BorrowStatus.OVERDUE],
    [BorrowStatus.OVERDUE]: [BorrowStatus.RETURNED],
    [BorrowStatus.RETURNED]: [],
    [BorrowStatus.CANCELLED]: [],
};
const USER_SELECT = { id: true, name: true, email: true };
let BorrowRequestsService = class BorrowRequestsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
        if (!book)
            throw new NotFoundException(`Book ${dto.bookId} not found`);
        const existing = await this.prisma.borrowRequest.findFirst({
            where: { userId, bookId: book.id, status: { in: ACTIVE_STATUSES } },
        });
        if (existing) {
            throw new ConflictException('You already have an active request for this book');
        }
        const created = await this.prisma.borrowRequest.create({
            data: {
                userId,
                bookId: book.id,
                bookTitle: book.title,
                bookAuthor: book.author,
            },
        });
        return this.withOverdueInfo(created);
    }
    async findMine(userId) {
        const requests = await this.prisma.borrowRequest.findMany({
            where: { userId },
            orderBy: { requestDate: 'desc' },
        });
        return requests.map((r) => this.withOverdueInfo(r));
    }
    async findAll(status, page = 1, limit = 20) {
        const currentPage = Math.max(page, 1);
        const take = Math.min(Math.max(limit, 1), 100);
        const where = status ? { status } : {};
        const [rows, total] = await this.prisma.$transaction([
            this.prisma.borrowRequest.findMany({
                where,
                include: { user: { select: USER_SELECT } },
                orderBy: { requestDate: 'desc' },
                skip: (currentPage - 1) * take,
                take,
            }),
            this.prisma.borrowRequest.count({ where }),
        ]);
        return {
            data: rows.map((r) => this.withOverdueInfo(r)),
            meta: { total, page: currentPage, limit: take, totalPages: Math.ceil(total / take) },
        };
    }
    async updateStatus(id, dto) {
        const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
        if (!request)
            throw new NotFoundException(`Borrow request ${id} not found`);
        const next = dto.status;
        if (!ALLOWED_TRANSITIONS[request.status].includes(next)) {
            throw new ConflictException(`A ${request.status} request cannot be changed to ${next}`);
        }
        if (dto.dueDate && next !== BorrowStatus.BORROWED) {
            throw new BadRequestException('dueDate can only be set when marking a request BORROWED');
        }
        const now = new Date();
        const data = { status: next };
        if (next === BorrowStatus.BORROWED) {
            data.dueDate = dto.dueDate ? endOfDayUtc(dto.dueDate) : addDays(now, LOAN_PERIOD_DAYS);
        }
        if (next === BorrowStatus.RETURNED) {
            data.returnDate = now;
            data.fineAmount = request.dueDate
                ? calculateFine(request.dueDate, now, DEFAULT_FINE_RATE_PER_DAY)
                : 0;
        }
        const updated = await this.prisma.$transaction(async (tx) => {
            const claimed = await tx.borrowRequest.updateMany({
                where: { id, status: request.status },
                data,
            });
            if (claimed.count === 0) {
                throw new ConflictException('This request was just changed by someone else. Refresh and try again.');
            }
            if (next === BorrowStatus.BORROWED) {
                const stock = await tx.book.updateMany({
                    where: { id: request.bookId, availableCopies: { gt: 0 } },
                    data: { availableCopies: { decrement: 1 } },
                });
                if (stock.count === 0) {
                    throw new ConflictException('No copies of this book are available to lend right now');
                }
            }
            if (next === BorrowStatus.RETURNED) {
                await tx.book.update({
                    where: { id: request.bookId },
                    data: { availableCopies: { increment: 1 } },
                });
            }
            return tx.borrowRequest.findUniqueOrThrow({
                where: { id },
                include: { user: { select: USER_SELECT } },
            });
        });
        return this.withOverdueInfo(updated);
    }
    async cancelOwn(userId, id) {
        const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
        if (!request || request.userId !== userId) {
            throw new NotFoundException(`Borrow request ${id} not found`);
        }
        const cancellable = [BorrowStatus.REQUESTED, BorrowStatus.APPROVED];
        if (!cancellable.includes(request.status)) {
            throw new ConflictException('Only requests that have not been borrowed yet can be cancelled');
        }
        const claimed = await this.prisma.borrowRequest.updateMany({
            where: { id, status: request.status },
            data: { status: BorrowStatus.CANCELLED },
        });
        if (claimed.count === 0) {
            throw new ConflictException('This request was just changed. Refresh and try again.');
        }
        const updated = await this.prisma.borrowRequest.findUniqueOrThrow({ where: { id } });
        return this.withOverdueInfo(updated);
    }
    withOverdueInfo(request) {
        const open = request.status === BorrowStatus.BORROWED || request.status === BorrowStatus.OVERDUE;
        const now = new Date();
        const pastDue = open && request.dueDate !== null && request.dueDate < now;
        const projectedFine = pastDue && request.dueDate ? calculateFine(request.dueDate, now) : 0;
        return { ...request, isOverdue: pastDue, projectedFine };
    }
};
BorrowRequestsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], BorrowRequestsService);
export { BorrowRequestsService };
function addDays(date, days) {
    return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}
function endOfDayUtc(isoDate) {
    return new Date(`${isoDate}T23:59:59.999Z`);
}
//# sourceMappingURL=borrow-requests.service.js.map