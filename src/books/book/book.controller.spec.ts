import { Test, TestingModule } from "@nestjs/testing";
import { BookController } from "./book.controller";
import { BookService } from "./book.service";
import { DatabaseService } from "src/database/database.service";
import { Prisma } from "prisma/generated/prisma"; 

describe("BookController", () => {
  let controller: BookController;
  let bookService: BookService;

  const mockBookService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookController],
      providers: [
        DatabaseService,
        {
          provide: BookService,
          useValue: mockBookService,
        },
      ],
    }).compile();

    controller = module.get<BookController>(BookController);
    bookService = module.get<BookService>(BookService);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create", () => {
    it("should create a book", async () => {
      const createBookDto: Prisma.BookCreateInput = {
        ISBN: "1234567890",
        title: "Test Book",
        publisher: { connect: { id: 1 } },
      };
      const createdBook = { id: 1, ...createBookDto };

      mockBookService.create.mockResolvedValue(createdBook);

      expect(await controller.create(createBookDto)).toEqual(createdBook);
      expect(mockBookService.create).toHaveBeenCalledWith(createBookDto);
    });
  });

  describe("findAll", () => {
    it("should return an array of books", async () => {
      const books = [
        {
          id: 1,
          ISBN: "1234567890",
          title: "Test Book 1",
          publisher: {
            name: "Publisher A",
            address: "Address A",
          },
        },
        {
          id: 2,
          ISBN: "0987654321",
          title: "Test Book 2",
          publisher: {
            name: "Publisher B",
            address: "Address B",
          },
        },
      ];
      mockBookService.findAll.mockResolvedValue(books);
      const result = await controller.findAll();

      expect(result).toEqual(books);
      expect(mockBookService.findAll).toHaveBeenCalled();
    });
  });

  describe("findOne", () => {
    it("should return a book by id", async () => {
      const bookId = "1";
      const book = {
        id: 1,
        ISBN: "1234567890",
        title: "Test Book",
        publisher: {
          name: "Publisher A",
          address: "Address A",
        },
      };
      mockBookService.findOne.mockResolvedValue(book);

      expect(await controller.findOne(bookId)).toEqual(book);
      expect(mockBookService.findOne).toHaveBeenCalledWith(+bookId);
    });
  });

  describe("update", () => {
    it("should update a book", async () => {
      const bookId = "1";
      const updateBookDto: Prisma.BookUpdateInput = {
        title: "Updated Test Book",
      };
      const updatedBook = { id: 1, ...updateBookDto };

      mockBookService.update.mockResolvedValue(updatedBook);

      expect(await controller.update(bookId, updateBookDto)).toEqual(updatedBook);
      expect(mockBookService.update).toHaveBeenCalledWith(+bookId, updateBookDto);
    });
  });

  describe("remove", () => {
    it("should remove a book", async () => {
      const bookId = "1";
      mockBookService.remove.mockResolvedValue(`Book deleted successfully with ID: ${bookId}`);

      expect(await controller.remove(bookId)).toEqual(`Book deleted successfully with ID: ${bookId}`);
      expect(mockBookService.remove).toHaveBeenCalledWith(+bookId);
    });
  });
});
