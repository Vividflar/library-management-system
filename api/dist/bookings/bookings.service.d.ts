import { BookingStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
export declare class BookingsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: number, dto: CreateBookingDto): Promise<{
        space: {
            name: string;
            id: number;
            capacity: number;
        };
    } & {
        id: number;
        createdAt: Date;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        date: Date;
        startTime: string;
        endTime: string;
    }>;
    findMine(userId: number): Prisma.PrismaPromise<({
        space: {
            name: string;
            id: number;
            capacity: number;
        };
    } & {
        id: number;
        createdAt: Date;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        date: Date;
        startTime: string;
        endTime: string;
    })[]>;
    findAll(filters: {
        status?: BookingStatus;
        spaceId?: number;
        date?: string;
    }, page?: number, limit?: number): Promise<{
        data: ({
            user: {
                name: string;
                id: number;
                email: string;
            };
            space: {
                name: string;
                id: number;
                capacity: number;
            };
        } & {
            id: number;
            createdAt: Date;
            status: import("@prisma/client").$Enums.BookingStatus;
            userId: number;
            spaceId: number;
            date: Date;
            startTime: string;
            endTime: string;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    cancel(userId: number, role: Role, id: number): Promise<{
        space: {
            name: string;
            id: number;
            capacity: number;
        };
    } & {
        id: number;
        createdAt: Date;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        date: Date;
        startTime: string;
        endTime: string;
    }>;
    private assertNotInThePast;
}
