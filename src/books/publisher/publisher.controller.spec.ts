import { Test, TestingModule } from "@nestjs/testing";
import { PublisherController } from "./publisher.controller";
import { PublisherService } from "./publisher.service";
import { Prisma } from "prisma/generated/prisma";
import { DatabaseService } from "src/database/database.service";

describe("PublisherController", () => {
  let controller: PublisherController;

  const mockBookService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PublisherController],
      providers: [PublisherService, DatabaseService, {
        provide: PublisherService,
        useValue: mockBookService,
      }],
    }).compile();

    controller = module.get<PublisherController>(PublisherController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
  describe("create", () => {
    it("should create a publisher", async () => {
      const createPublisherDto: Prisma.PublisherCreateInput = {
        name: "Test Publisher",
      };
      const createdPublisher = { id: 1, ...createPublisherDto };

      mockBookService.create.mockResolvedValue(createdPublisher);

      expect(await controller.create(createPublisherDto)).toEqual(
        createdPublisher,
      );
      expect(mockBookService.create).toHaveBeenCalledWith(createPublisherDto);
    });

    it("should throw an error if creation fails", async () => {
      const createPublisherDto: Prisma.PublisherCreateInput = {
        name: "Test Publisher",
      };

      mockBookService.create.mockRejectedValue(new Error("Creation failed"));

      await expect(controller.create(createPublisherDto)).rejects.toThrow(
        "Creation failed",
      );
    });
  });
  describe("findAll", () => {
    it("should return an array of publishers", async () => {
      const publishers = [
        {
          id: 1,
          name: "Publisher A",
        },
        {
          id: 2,
          name: "Publisher B",
        },
      ];
      mockBookService.findAll.mockResolvedValue(publishers);
      const result = await controller.findAll();

      expect(result).toEqual(publishers);
      expect(mockBookService.findAll).toHaveBeenCalled();
    });
  });

  describe("findOne", () => {
    it("should return a publisher by id", async () => {
      const publisherId = "1";
      const publisher = {
        id: 1,
        name: "Publisher A",
      };
      mockBookService.findOne.mockResolvedValue(publisher);

      expect(await controller.findOne(publisherId)).toEqual(publisher);
      expect(mockBookService.findOne).toHaveBeenCalledWith(+publisherId);
    });
  });

  describe("update", () => {
    it("should update a publisher", async () => {
      const publisherId = "1";
      const updatePublisherDto: Prisma.PublisherUpdateInput = {
        name: "Updated Publisher",
      };
      const updatedPublisher = { id: 1, ...updatePublisherDto };

      mockBookService.update.mockResolvedValue(updatedPublisher);

      expect(await controller.update(publisherId, updatePublisherDto)).toEqual(
        updatedPublisher,
      );
      expect(mockBookService.update).toHaveBeenCalledWith(
        +publisherId,
        updatePublisherDto,
      );
    });
  });

  describe("remove", () => {
    it("should remove a publisher", async () => {
      const publisherId = "1";
      mockBookService.remove.mockResolvedValue(
        `Publisher deleted successfully with ID: ${publisherId}`,
      );

      expect(await controller.remove(publisherId)).toEqual(
        `Publisher deleted successfully with ID: ${publisherId}`,
      );
      expect(mockBookService.remove).toHaveBeenCalledWith(+publisherId);
    });
  });
});
