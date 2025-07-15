import { Injectable } from "@nestjs/common";
// import { CreateBookDto } from './dto/create-book.dto';
// import { UpdateBookDto } from './dto/update-book.dto';
import { DatabaseService } from "src/database/database.service";
import { SmartCachingService } from "src/smart-caching/smart-caching.service";
import { Prisma } from "prisma/generated/prisma";
import { ConflictException } from "@nestjs/common";

@Injectable()
export class BookService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly cache: SmartCachingService,
  ) {}

  async create(createBookDto: Prisma.BookCreateInput) {
    let cacheKey = `book:create:${createBookDto.ISBN}`;
    try {
      const book = await this.cache.writeThrough(
        cacheKey,
        createBookDto,
        (data) => this.databaseService.book.create({ data }),
        300,
      ); // maybe a longer TTL for newly created books
      return book;
    } catch (error) {
      if (error.code === "P2002") {
        // Prisma’s unique‐constraint error
        throw new ConflictException(
          "A book with that ISBN already exists.",
        );
      }
      throw error;
    }
  }

  async findAll() {
    return await this.cache.cacheAside(
      "books:all",
      () =>
        this.databaseService.book.findMany({
          include: {
            publisher: {
              select: {
                name: true,
                address: true,
              },
            },
          },
        }),
      60, // Cache for 1 minute
    );
  }

  async findOne(id: number) {
    return await this.cache.cacheAside(
      `book:${id}`,
      () =>
        this.databaseService.book.findUnique({
          where: { id },
          include: {
            publisher: {
              select: {
                name: true,
                address: true,
              },
            },
          },
        }),
      60, // Cache for 1 minute
    );
  }

  async update(id: number, updateBookDto: Prisma.BookUpdateInput) {
    return await this.cache.writeThrough(
      `book:update:${id}`,
      updateBookDto,
      (data) => this.databaseService.book.update({ where: { id }, data }),
      300,
    );
  }

  async remove(id: number) {
    await this.databaseService.book.delete({ where: { id } });
    await this.cache.invalidate(`book:create:${id}`);
    return `Book deleted successfully with ID: ${id}`;
  }
}
