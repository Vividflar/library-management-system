var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
let BooksService = class BooksService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(genreId, search, page = 1, limit = 10, sortBy) {
        const currentPage = Math.max(page, 1);
        const take = Math.min(Math.max(limit, 1), 100);
        const where = {};
        if (genreId !== undefined) {
            where.genreId = genreId;
        }
        if (search && search.trim()) {
            where.OR = [
                { title: { contains: search.trim(), mode: 'insensitive' } },
                { author: { contains: search.trim(), mode: 'insensitive' } },
            ];
        }
        const orderBy = sortBy === 'author'
            ? [{ author: 'asc' }, { title: 'asc' }]
            : [{ title: 'asc' }];
        const [data, total] = await this.prisma.$transaction([
            this.prisma.book.findMany({
                where,
                include: { genre: true },
                orderBy,
                skip: (currentPage - 1) * take,
                take,
            }),
            this.prisma.book.count({ where }),
        ]);
        return {
            data,
            meta: {
                total,
                page: currentPage,
                limit: take,
                totalPages: Math.ceil(total / take),
            },
        };
    }
    async findOne(id) {
        const book = await this.prisma.book.findUnique({
            where: { id },
            include: { genre: true },
        });
        if (!book)
            throw new NotFoundException(`Book ${id} not found`);
        return book;
    }
    async create(dto) {
        await this.assertGenreExists(dto.genreId);
        try {
            return await this.prisma.book.create({
                data: { ...dto, availableCopies: dto.totalCopies },
                include: { genre: true },
            });
        }
        catch (e) {
            throw this.toHttpError(e);
        }
    }
    async update(id, dto) {
        const book = await this.findOne(id);
        if (dto.genreId !== undefined) {
            await this.assertGenreExists(dto.genreId);
        }
        const data = { ...dto };
        if (dto.totalCopies !== undefined) {
            const onLoan = book.totalCopies - book.availableCopies;
            if (dto.totalCopies < onLoan) {
                throw new BadRequestException(`totalCopies cannot be lower than the ${onLoan} copies currently on loan`);
            }
            data.availableCopies = dto.totalCopies - onLoan;
        }
        try {
            return await this.prisma.book.update({
                where: { id },
                data,
                include: { genre: true },
            });
        }
        catch (e) {
            throw this.toHttpError(e);
        }
    }
    async remove(id) {
        await this.findOne(id);
        try {
            return await this.prisma.book.delete({ where: { id } });
        }
        catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2003') {
                throw new ConflictException('This book has borrow history and cannot be deleted');
            }
            throw e;
        }
    }
    async assertGenreExists(genreId) {
        const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
        if (!genre)
            throw new NotFoundException(`Genre ${genreId} not found`);
    }
    toHttpError(e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError &&
            e.code === 'P2002') {
            return new ConflictException('A book with this ISBN already exists');
        }
        return e;
    }
};
BooksService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], BooksService);
export { BooksService };
//# sourceMappingURL=books.service.js.map