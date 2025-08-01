import { Test, TestingModule } from "@nestjs/testing";
import { LoanController } from "./loan.controller";
import { LoanService } from "./loan.service";
import { Prisma } from "prisma/generated/prisma";
import { DatabaseService } from "src/database/database.service";

describe("LoanController", () => {
  let controller: LoanController;
  let loanService: LoanService;

  const mockLoanService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LoanController],
      providers: [
        {
          provide: LoanService,
          useValue: mockLoanService,
        },
      ],
    }).compile();

    controller = module.get<LoanController>(LoanController);
    loanService = module.get<LoanService>(LoanService);
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create", () => {
    it("should create a book loan", async () => {
      const createLoanDto: Prisma.LoansCreateInput = {
        bookCopy: { connect: { id: "1" } },
        member: { connect: { id: 1 } },
        penaltyAmount: 0,
      };
      const createdLoan = { id: 1, ...createLoanDto };

      mockLoanService.create.mockResolvedValue(createdLoan);

      expect(await controller.create(createLoanDto)).toEqual(createdLoan);
      expect(mockLoanService.create).toHaveBeenCalledWith(createLoanDto);
    });
  });

  describe("findOne", () => {
    it("should return a book loan by id", async () => {
      const loan = {
        id: 1,
        bookCopy: { id: "1" },
        member: { id: 1 },
        penaltyAmount: 0,
      };

      mockLoanService.findOne.mockResolvedValue(loan);

      expect(await controller.findOne("1")).toEqual(loan);
      expect(mockLoanService.findOne).toHaveBeenCalledWith(1);
    });
  });

  describe("remove", () => {
    it("should remove a book loan", async () => {
      const removedLoan = {
        id: 1,
        bookCopy: { id: "1" },
        member: { id: 1 },
        penaltyAmount: 0,
      };

      mockLoanService.remove.mockResolvedValue(removedLoan);

      expect(await controller.remove("1")).toEqual(removedLoan);
      expect(mockLoanService.remove).toHaveBeenCalledWith(1);
    });
  });

  describe("update", () => {
    it("should update a book loan", async () => {
      const updateLoanDto: Prisma.LoansUpdateInput = {
        penaltyAmount: 10,
      };
      const updatedLoan = { id: 1, ...updateLoanDto };

      mockLoanService.update.mockResolvedValue(updatedLoan);

      expect(await controller.update("1", updateLoanDto)).toEqual(updatedLoan);
      expect(mockLoanService.update).toHaveBeenCalledWith(1, updateLoanDto);
    });
  });
  
  describe("findAll", () => {
    it("should return an array of book loans", async () => {
      const loans = [
        { id: 1, bookCopy: { id: "1" }, member: { id: 1 }, penaltyAmount: 0 },
      ];

      mockLoanService.findAll.mockResolvedValue(loans);

      expect(await controller.findAll()).toEqual(loans);
      expect(mockLoanService.findAll).toHaveBeenCalled();
    });
  });
});
