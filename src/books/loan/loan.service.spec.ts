import { Test, TestingModule } from "@nestjs/testing";
import { LoanService } from "./loan.service";
import { ConflictException } from "@nestjs/common";
import { SmartCachingService } from "src/smart-caching/smart-caching.service";
import { DatabaseService } from "src/database/database.service";
import { Prisma } from "prisma/generated/prisma";

describe("LoanService", () => {
  let service: LoanService;
  const mockDatabaseService = {
    loans: {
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
      providers: [LoanService, {
        provide: DatabaseService,
        useValue: mockDatabaseService,
      }, { provide: SmartCachingService, useValue: mockCacheService }],
    }).compile();

    service = module.get<LoanService>(LoanService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("createLoan", () => {
    it("should create a loan and cache it", async () => {
      const createLoanDto: Prisma.LoansCreateInput = {
        bookCopy: { connect: { id: "1" } },
        member: { connect: { id: 1 } },
        penaltyAmount: 0,
      };
    });
  });

  describe("findAll", () => {
    it("should return an array of loans", async () => {
      const mockLoans = [
        {
          id: 1,
          penaltyAmount: 0,
          bookCopy: {
            id: "1",
            book: {
              title: "Book One",
              ISBN: "1234567890",
            },
          },
        },
        {
          id: 2,
          penaltyAmount: 10,
          bookCopy: {
            id: "2",
            book: {
              title: "Book Two",
              ISBN: "0987654321",
            },
          },
        },
      ];

      mockCacheService.cacheAside.mockResolvedValue(mockLoans);
      mockDatabaseService.loans.findMany.mockResolvedValue(mockLoans); // optional, for realism

      const result = await service.findAll();

      expect(mockCacheService.cacheAside).toHaveBeenCalledWith(
        "loans:all",
        expect.any(Function),
      );
      expect(result).toEqual(mockLoans);
    });
  });

  describe("findOne", () => {
    it("should return a loan by id", async () => {
      const mockLoan = {
        id: 1,
        penaltyAmount: 0,
        bookCopy: {
          id: "1",
          book: {
            title: "Book One",
            ISBN: "1234567890",
          },
        },
      };

      mockCacheService.cacheAside.mockResolvedValue(mockLoan);
      mockDatabaseService.loans.findUnique.mockResolvedValue(mockLoan); // optional, for realism

      const result = await service.findOne(1);

      expect(mockCacheService.cacheAside).toHaveBeenCalledWith(
        `loan:1`,
        expect.any(Function),
      );
      expect(result).toEqual(mockLoan);
    });
  });

  describe("update", () => {
    it("should update a loan and cache the result", async () => {
      const updateLoanDto: Prisma.LoansUpdateInput = {
        penaltyAmount: 5,
      };

      const updatedLoan = {
        id: 1,
        ...updateLoanDto,
        bookCopy: {
          id: "1",
          book: {
            title: "Book One",
            ISBN: "1234567890",
          },
        },
      };

      mockCacheService.writeThrough.mockImplementation(
        async (_key, _value, callback) => {
          return callback(updateLoanDto); // simulate callback execution
        },
      );

      //Correct this line:
      mockDatabaseService.loans.update.mockResolvedValue(updatedLoan);

      const result = await service.update(1, updateLoanDto as any);

      expect(mockCacheService.writeThrough).toHaveBeenCalledWith(
        `loan:update:1`,
        updateLoanDto,
        expect.any(Function),
        300,
      );

      expect(result).toEqual(updatedLoan);
    });
  });
});
