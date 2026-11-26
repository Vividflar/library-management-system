import { GenresService } from './genres.service.js';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';
export declare class GenresController {
    private genresService;
    constructor(genresService: GenresService);
    create(dto: CreateGenreDto): Promise<{
        name: string;
        slug: string;
        id: number;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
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
}
