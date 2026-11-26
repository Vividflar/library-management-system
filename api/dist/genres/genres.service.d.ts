import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';
export declare class GenresService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateGenreDto): Promise<{
        name: string;
        slug: string;
        id: number;
    }>;
    findAll(): Prisma.PrismaPromise<({
        _count: {
            books: number;
        };
    } & {
        name: string;
        slug: string;
        id: number;
    })[]>;
    findOne(id: number): Promise<{
        books: {
            id: number;
            title: string;
            author: string;
            isbn: string;
            coverImage: string | null;
            totalCopies: number;
            genreId: number;
            availableCopies: number;
        }[];
    } & {
        name: string;
        slug: string;
        id: number;
    }>;
    update(id: number, dto: UpdateGenreDto): Promise<{
        name: string;
        slug: string;
        id: number;
    }>;
    remove(id: number): Promise<{
        name: string;
        slug: string;
        id: number;
    }>;
    private toHttpError;
}
