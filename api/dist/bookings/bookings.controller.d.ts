import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import type { AuthenticatedRequest } from '../auth/authenticated-request.js';
export declare class BookingsController {
    private bookingsService;
    constructor(bookingsService: BookingsService);
    create(req: AuthenticatedRequest, dto: CreateBookingDto): Promise<{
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
    findMine(req: AuthenticatedRequest): import("@prisma/client").Prisma.PrismaPromise<({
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
    cancel(req: AuthenticatedRequest, id: number): Promise<{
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
}
