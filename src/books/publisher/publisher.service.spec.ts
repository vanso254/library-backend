import { Test, TestingModule } from "@nestjs/testing";
import { PublisherService } from "./publisher.service";
import { ConflictException } from "@nestjs/common";
import { Prisma } from "prisma/generated/prisma";
import { SmartCachingService } from "src/smart-caching/smart-caching.service";
import { DatabaseService } from "src/database/database.service";

describe("PublisherService", () => {
  let service: PublisherService;
  let databaseService: DatabaseService;

  const mockDatabaseService = {
    publisher: {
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
      providers: [PublisherService, {
        provide: DatabaseService,
        useValue: mockDatabaseService,
      }, {
        provide: SmartCachingService,
        useValue: mockCacheService,
      }],
    }).compile();

    service = module.get<PublisherService>(PublisherService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
  describe("createPublisher", () => {
    it("should create a publisher and cache it", async () => {
      const createPublisherDto: Prisma.PublisherCreateInput = {
        name: "Test Publisher",
      };
      const createdPublisher = { id: 1, ...createPublisherDto };

      mockCacheService.writeThrough.mockImplementation(
        async (_key, _value, callback) => {
          return callback(createPublisherDto);
        },
      );
      mockDatabaseService.publisher.create.mockResolvedValue(createdPublisher);

      expect(await service.create(createPublisherDto)).toEqual(
        createdPublisher,
      );
      expect(mockCacheService.writeThrough).toHaveBeenCalled();
      expect(mockDatabaseService.publisher.create).toHaveBeenCalledWith({
        data: createPublisherDto,
      });
    });

    it("should throw ConflictException if publisher already exists", async () => {
      const createPublisherDto: Prisma.PublisherCreateInput = {
        name: "Existing Publisher",
      };

      mockDatabaseService.publisher.create.mockRejectedValue(
        new ConflictException("Publisher already exists"),
      );

      await expect(service.create(createPublisherDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe("findAll", () => {
    it("should return an array of publishers", async () => {
      const publishers = [
        { id: 1, name: "Publisher 1" },
        { id: 2, name: "Publisher 2" },
      ];

      mockCacheService.cacheAside.mockResolvedValue(publishers);
      mockDatabaseService.publisher.findMany.mockResolvedValue(publishers);

      expect(await service.findAll()).toEqual(publishers);
      expect(mockCacheService.cacheAside).toHaveBeenCalledWith(
        "publishers:all",
        expect.any(Function),
        60,
      );
    });
  });
  describe("findOne", () => {
    it("should return a publisher by id", async () => {
      const publisherId = 1;
      const publisher = { id: publisherId, name: "Publisher A" };

      mockCacheService.cacheAside.mockResolvedValue(publisher);
      mockDatabaseService.publisher.findUnique.mockResolvedValue(publisher);

      expect(await service.findOne(publisherId)).toEqual(publisher);
      expect(mockCacheService.cacheAside).toHaveBeenCalledWith(
        `publisher:${publisherId}`,
        expect.any(Function),
        60,
      );
    });
  });
  describe("update", () => {
    it("should update a publisher and cache the result", async () => {
      const publisherId = 1;
      const updatePublisherDto: Prisma.PublisherUpdateInput = {
        name: "Updated Publisher",
      };
      const updatedPublisher = { id: publisherId, ...updatePublisherDto };

      mockCacheService.writeThrough.mockImplementation(
        async (_key, _value, callback) => {
          return callback(updatePublisherDto);
        },
      );
      mockDatabaseService.publisher.update.mockResolvedValue(updatedPublisher);

      expect(await service.update(publisherId, updatePublisherDto)).toEqual(
        updatedPublisher,
      );
      expect(mockCacheService.writeThrough).toHaveBeenCalledWith(
        `publisher:update:${publisherId}`,
        updatePublisherDto,
        expect.any(Function),
        300,
      );
    });
  });
  
  describe("remove", () => {
    it("should remove a publisher and invalidate cache", async () => {
      const publisherId = 1;

      mockDatabaseService.publisher.delete.mockResolvedValue({ id: publisherId });
      await service.remove(publisherId);

      expect(mockDatabaseService.publisher.delete).toHaveBeenCalledWith({
        where: { id: publisherId },
      });
      expect(mockCacheService.invalidate).toHaveBeenCalledWith(
        `publisher:create:${publisherId}`,
      );
    });
  });
});
