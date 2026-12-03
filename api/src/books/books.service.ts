import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    genreId?: number,
    search?: string,
    page = 1,
    limit = 10,
    sortBy?: string,
  ) {
    // Keep paging values sane: page >= 1, 1 <= limit <= 100
    const currentPage = Math.max(page, 1);
    const take = Math.min(Math.max(limit, 1), 100);

    // Build the where clause only from the filters that were actually supplied
    const where: Prisma.BookWhereInput = {};
    if (genreId !== undefined) {
      where.genreId = genreId;
    }
    if (search && search.trim()) {
      where.OR = [
        { title: { contains: search.trim(), mode: 'insensitive' } },
        { author: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    // Only sort by columns we allow; anything else falls back to title
    const orderBy: Prisma.BookOrderByWithRelationInput[] =
      sortBy === 'author'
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

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) throw new NotFoundException(`Book ${id} not found`);
    return book;
  }

  async create(dto: CreateBookDto) {
    await this.assertGenreExists(dto.genreId);
    try {
      return await this.prisma.book.create({
        // A brand-new title starts with every copy available
        data: { ...dto, availableCopies: dto.totalCopies },
        include: { genre: true },
      });
    } catch (e) {
      throw this.toHttpError(e);
    }
  }

  async update(id: number, dto: UpdateBookDto) {
    const book = await this.findOne(id);
    if (dto.genreId !== undefined) {
      await this.assertGenreExists(dto.genreId);
    }

    const data: Prisma.BookUncheckedUpdateInput = { ...dto };

    // Keep availableCopies consistent when the stock count changes
    if (dto.totalCopies !== undefined) {
      const onLoan = book.totalCopies - book.availableCopies;
      if (dto.totalCopies < onLoan) {
        throw new BadRequestException(
          `totalCopies cannot be lower than the ${onLoan} copies currently on loan`,
        );
      }
      data.availableCopies = dto.totalCopies - onLoan;
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data,
        include: { genre: true },
      });
    } catch (e) {
      throw this.toHttpError(e);
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    try {
      return await this.prisma.book.delete({ where: { id } });
    } catch (e) {
      // P2003: borrow requests still point at this book
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2003') {
        throw new ConflictException('This book has borrow history and cannot be deleted');
      }
      throw e;
    }
  }

  private async assertGenreExists(genreId: number) {
    const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
    if (!genre) throw new NotFoundException(`Genre ${genreId} not found`);
  }

  private toHttpError(e: unknown): unknown {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      return new ConflictException('A book with this ISBN already exists');
    }
    return e;
  }
}
