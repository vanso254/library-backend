import { Test, TestingModule } from "@nestjs/testing";
import { MembersService } from "./members.service";
import { ConflictException } from "@nestjs/common";
import { Prisma } from "prisma/generated/prisma";
import { SmartCachingService } from "src/smart-caching/smart-caching.service";
import { DatabaseService } from "src/database/database.service";

describe("MembersService", () => {
  let service: MembersService;

  const mockDatabaseService = {
    member: {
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
      providers: [MembersService, {
        provide: DatabaseService,
        useValue: mockDatabaseService,
      }, { provide: SmartCachingService, useValue: mockCacheService }],
    }).compile();

    service = module.get<MembersService>(MembersService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

});
