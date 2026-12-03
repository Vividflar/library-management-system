var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { BookingStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
const USER_SELECT = { id: true, name: true, email: true };
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const toDate = (isoDate) => new Date(`${isoDate}T00:00:00.000Z`);
let BookingsService = class BookingsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        if (dto.endTime <= dto.startTime) {
            throw new BadRequestException('endTime must be after startTime');
        }
        this.assertNotInThePast(dto.date);
        const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
        if (!space)
            throw new NotFoundException(`Space ${dto.spaceId} not found`);
        const date = toDate(dto.date);
        try {
            return await this.prisma.$transaction(async (tx) => {
                const conflict = await tx.booking.findFirst({
                    where: {
                        spaceId: dto.spaceId,
                        date,
                        status: BookingStatus.CONFIRMED,
                        startTime: { lt: dto.endTime },
                        endTime: { gt: dto.startTime },
                    },
                });
                if (conflict) {
                    throw new ConflictException('This space is already booked for that time');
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
                });
            }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
        }
        catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2034') {
                throw new ConflictException('That slot was just taken by someone else. Please try again.');
            }
            throw e;
        }
    }
    findMine(userId) {
        return this.prisma.booking.findMany({
            where: { userId },
            include: { space: true },
            orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
        });
    }
    async findAll(filters, page = 1, limit = 20) {
        if (filters.date && !DATE_PATTERN.test(filters.date)) {
            throw new BadRequestException('date must be in YYYY-MM-DD format');
        }
        const currentPage = Math.max(page, 1);
        const take = Math.min(Math.max(limit, 1), 100);
        const where = {};
        if (filters.status)
            where.status = filters.status;
        if (filters.spaceId !== undefined)
            where.spaceId = filters.spaceId;
        if (filters.date)
            where.date = toDate(filters.date);
        const [data, total] = await this.prisma.$transaction([
            this.prisma.booking.findMany({
                where,
                include: { space: true, user: { select: USER_SELECT } },
                orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
                skip: (currentPage - 1) * take,
                take,
            }),
            this.prisma.booking.count({ where }),
        ]);
        return {
            data,
            meta: { total, page: currentPage, limit: take, totalPages: Math.ceil(total / take) },
        };
    }
    async cancel(userId, role, id) {
        const booking = await this.prisma.booking.findUnique({ where: { id } });
        if (!booking)
            throw new NotFoundException(`Booking ${id} not found`);
        if (role !== Role.LIBRARIAN && booking.userId !== userId) {
            throw new ForbiddenException('You can only cancel your own bookings');
        }
        if (booking.status === BookingStatus.CANCELLED) {
            throw new ConflictException('This booking is already cancelled');
        }
        return this.prisma.booking.update({
            where: { id },
            data: { status: BookingStatus.CANCELLED },
            include: { space: true },
        });
    }
    assertNotInThePast(isoDate) {
        const yesterday = new Date();
        yesterday.setUTCDate(yesterday.getUTCDate() - 1);
        if (isoDate < yesterday.toISOString().slice(0, 10)) {
            throw new BadRequestException('You cannot book a date that has already passed');
        }
    }
};
BookingsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], BookingsService);
export { BookingsService };
//# sourceMappingURL=bookings.service.js.map