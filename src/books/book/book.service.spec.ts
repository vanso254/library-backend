import { Test, TestingModule } from "@nestjs/testing";
import { BookService } from "./book.service";
import { ConflictException } from "@nestjs/common";
import { Prisma } from "prisma/generated/prisma";
import { SmartCachingService } from "src/smart-caching/smart-caching.service";
import { DatabaseService } from "../../database/database.service"; // relative path

describe("BookService", () => {
  let service: BookService;
  const mockDatabaseService = {
    book: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const mockCacheService = {
    writeThrough: jest.fn(),
    cacheAside: jest.fn(),
    readThrough: jest.fn(),
    invalidate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BookService, {
        provide: DatabaseService,
        useValue: mockDatabaseService,
      }, { provide: SmartCachingService, useValue: mockCacheService }],
    }).compile();

    service = module.get<BookService>(BookService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("createBook", () => {
    it("should create a book and cache it", async () => {
      // Define the input data for creating a book
      const createBookDto: Prisma.BookCreateInput = {
        ISBN: "1234567890",
        title: "Test Book",
        publisher: { connect: { id: 1 } },
      };
      // Define the expected result after creation (mocked response from DB)
      const createdBook = { id: 1, ...createBookDto };

      // Mock the caching service's writeThrough method:
      // Instead of hitting real cache, it just runs the callback (which simulates creating the book)
      mockCacheService.writeThrough.mockImplementation(
        async (_key, _value, callback) => {
          return callback(createBookDto);
        },
      );
      // Mock the database service's create method to return the created book
      mockDatabaseService.book.create.mockResolvedValue(createdBook);

      // Call the create method of the service with the mock data
      const result = await service.create(createBookDto as any); // `as any` is fine for mock input

      // Assert that the cache service was called with the correct parameters
      expect(mockCacheService.writeThrough).toHaveBeenCalledWith(
        `book:create:${createBookDto.ISBN}`,
        createBookDto,
        expect.any(Function),
        300,
      );

      // Assert that the result matches the expected created book object
      expect(result).toEqual(createdBook);
    });

    it("should throw ConflictException if book with same ISBN exists", async () => {
      const createBookDto: Prisma.BookCreateInput = {
        ISBN: "1234567890",
        title: "Test Book",
        publisher: { connect: { id: 1 } },
      };
      mockCacheService.writeThrough.mockRejectedValue({ code: "P2002" });

      await expect(service.create(createBookDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  it("should throw an error if an unexpected error occurs", async () => {
    const createBookDto: Prisma.BookCreateInput = {
      ISBN: "1234567890",
      title: "Test Book",
      publisher: { connect: { id: 1 } },
    };
    mockCacheService.writeThrough.mockRejectedValue(
      new Error("Unexpected error"),
    );

    await expect(service.create(createBookDto)).rejects.toThrow(
      "Unexpected error",
    );
  });

  it("should find all books and cache the result", async () => {
    const books = [
      { id: 1, title: "Book One" },
      { id: 2, title: "Book Two" },
    ];
    mockCacheService.cacheAside.mockResolvedValue(books);
    mockDatabaseService.book.findMany.mockResolvedValue(books);

    const result = await service.findAll();

    expect(mockCacheService.cacheAside).toHaveBeenCalledWith(
      "books:all",
      expect.any(Function),
      60,
    );
    expect(result).toEqual(books);
  });

  it("should find a book by id and cache the result", async () => {
    const book = { id: 1, title: "Book One" };
    mockCacheService.cacheAside.mockResolvedValue(book);
    mockDatabaseService.book.findUnique.mockResolvedValue(book);

    const result = await service.findOne(1);

    expect(mockCacheService.cacheAside).toHaveBeenCalledWith(
      `book:1`,
      expect.any(Function),
      60,
    );
    expect(result).toEqual(book);
  });

  describe("updateBook", () => {
    it("should update a book and cache the result", async () => {
      const updateBookDto: Prisma.BookUpdateInput = {
        title: "Updated Book",
      };
      const updatedBook = { id: 1, ...updateBookDto };

      mockCacheService.writeThrough.mockImplementation(
        async (_key, _value, callback) => {
          return callback(updatedBook);
        },
      );
      mockDatabaseService.book.update.mockResolvedValue(updatedBook);

      const result = await service.update(1, updateBookDto as any);

      expect(mockCacheService.writeThrough).toHaveBeenCalledWith(
        `book:update:1`,
        updateBookDto,
        expect.any(Function),
        300,
      );
      expect(result).toEqual(updatedBook);
    });
  });
  
  it("should throw an error if book to update does not exist", async () => {
    const updateBookDto: Prisma.BookUpdateInput = {
      title: "Updated Book",
    };
    mockCacheService.writeThrough.mockRejectedValue(new Error("Not found"));

    await expect(service.update(999, updateBookDto as any)).rejects.toThrow(
      "Not found",
    );
  });

  it("should remove a book and invalidate the cache", async () => {
    const bookId = 1;
    mockDatabaseService.book.delete.mockResolvedValue({ id: bookId });

    const result = await service.remove(bookId);

    expect(mockDatabaseService.book.delete).toHaveBeenCalledWith({
      where: { id: bookId },
    });
    expect(mockCacheService.invalidate).toHaveBeenCalledWith(
      `book:create:${bookId}`,
    );
    expect(result).toBe(`Book deleted successfully with ID: ${bookId}`);
  });
});
