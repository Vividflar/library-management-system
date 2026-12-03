import { BookingStatus, BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service.js';
import { UpdateBorrowRequestDto } from '../borrow-requests/dto/update-borrow-request.dto.js';
import { BookingsService } from '../bookings/bookings.service.js';
export declare class AdminController {
    private borrowRequestsService;
    private bookingsService;
    constructor(borrowRequestsService: BorrowRequestsService, bookingsService: BookingsService);
    listBorrowRequests(status?: BorrowStatus, page?: number, limit?: number): Promise<{
        data: ({
            user: {
                id: number;
                email: string;
                name: string;
            };
        } & {
            id: number;
            userId: number;
            bookId: number;
            bookTitle: string;
            bookAuthor: string;
            status: import("@prisma/client").$Enums.BorrowStatus;
            requestDate: Date;
            dueDate: Date | null;
            returnDate: Date | null;
            fineAmount: number;
        } & {
            isOverdue: boolean;
            projectedFine: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    updateBorrowRequest(id: number, dto: UpdateBorrowRequestDto): Promise<{
        user: {
            id: number;
            email: string;
            name: string;
        };
    } & {
        id: number;
        userId: number;
        bookId: number;
        bookTitle: string;
        bookAuthor: string;
        status: import("@prisma/client").$Enums.BorrowStatus;
        requestDate: Date;
        dueDate: Date | null;
        returnDate: Date | null;
        fineAmount: number;
    } & {
        isOverdue: boolean;
        projectedFine: number;
    }>;
    listBookings(status?: BookingStatus, spaceId?: number, date?: string, page?: number, limit?: number): Promise<{
        data: ({
            user: {
                id: number;
                email: string;
                name: string;
            };
            space: {
                id: number;
                name: string;
                capacity: number;
            };
        } & {
            id: number;
            userId: number;
            status: import("@prisma/client").$Enums.BookingStatus;
            createdAt: Date;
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
}
