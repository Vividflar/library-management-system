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
                name: string;
                id: number;
                email: string;
            };
        } & {
            id: number;
            bookId: number;
            status: import("@prisma/client").$Enums.BorrowStatus;
            dueDate: Date | null;
            userId: number;
            bookTitle: string;
            bookAuthor: string;
            requestDate: Date;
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
            name: string;
            id: number;
            email: string;
        };
    } & {
        id: number;
        bookId: number;
        status: import("@prisma/client").$Enums.BorrowStatus;
        dueDate: Date | null;
        userId: number;
        bookTitle: string;
        bookAuthor: string;
        requestDate: Date;
        returnDate: Date | null;
        fineAmount: number;
    } & {
        isOverdue: boolean;
        projectedFine: number;
    }>;
    listBookings(status?: BookingStatus, spaceId?: number, date?: string, page?: number, limit?: number): Promise<{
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
}
