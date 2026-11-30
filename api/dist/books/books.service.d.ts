import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
export declare class BooksService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(genreId?: number, search?: string, page?: number, limit?: number, sortBy?: string): Promise<{
        data: ({
            genre: {
                name: string;
                slug: string;
                id: number;
            };
        } & {
            id: number;
            title: string;
            author: string;
            isbn: string;
            coverImage: string | null;
            totalCopies: number;
            genreId: number;
            availableCopies: number;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: number): Promise<{
        genre: {
            name: string;
            slug: string;
            id: number;
        };
    } & {
        id: number;
        title: string;
        author: string;
        isbn: string;
        coverImage: string | null;
        totalCopies: number;
        genreId: number;
        availableCopies: number;
    }>;
    create(dto: CreateBookDto): Promise<{
        genre: {
            name: string;
            slug: string;
            id: number;
        };
    } & {
        id: number;
        title: string;
        author: string;
        isbn: string;
        coverImage: string | null;
        totalCopies: number;
        genreId: number;
        availableCopies: number;
    }>;
    update(id: number, dto: UpdateBookDto): Promise<{
        genre: {
            name: string;
            slug: string;
            id: number;
        };
    } & {
        id: number;
        title: string;
        author: string;
        isbn: string;
        coverImage: string | null;
        totalCopies: number;
        genreId: number;
        availableCopies: number;
    }>;
    remove(id: number): Promise<{
        id: number;
        title: string;
        author: string;
        isbn: string;
        coverImage: string | null;
        totalCopies: number;
        genreId: number;
        availableCopies: number;
    }>;
    private assertGenreExists;
    private toHttpError;
}
