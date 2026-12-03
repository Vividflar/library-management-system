import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
export declare const LOAN_PERIOD_DAYS = 14;
export declare class BorrowRequestsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: number, dto: CreateBorrowRequestDto): Promise<{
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
    findMine(userId: number): Promise<({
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
    findAll(status?: BorrowStatus, page?: number, limit?: number): Promise<{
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
    cancelOwn(userId: number, id: number): Promise<{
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
    private withOverdueInfo;
}
