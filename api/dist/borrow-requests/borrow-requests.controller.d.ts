import { BorrowRequestsService } from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import type { AuthenticatedRequest } from '../auth/authenticated-request.js';
export declare class BorrowRequestsController {
    private borrowRequestsService;
    constructor(borrowRequestsService: BorrowRequestsService);
    create(req: AuthenticatedRequest, dto: CreateBorrowRequestDto): Promise<{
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
    findMine(req: AuthenticatedRequest): Promise<({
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
    })[]>;
    cancel(req: AuthenticatedRequest, id: number): Promise<{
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
    updateStatus(id: number, dto: UpdateBorrowRequestDto): Promise<{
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
}
