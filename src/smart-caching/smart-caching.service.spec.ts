import { Test, TestingModule } from "@nestjs/testing";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { SmartCachingService } from "./smart-caching.service";

describe("SmartCachingService", () => {
  let service: SmartCachingService;
  let mockCacheManager: any;
  let mockDbService: any;

  beforeEach(async () => {
    mockCacheManager = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [SmartCachingService, {
        provide: CACHE_MANAGER,
        useValue: mockCacheManager,
      }],
    }).compile();

    service = module.get<SmartCachingService>(SmartCachingService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("cacheAside", () => {
    it("should return cached value if available", async () => {
      const key = "testKey";
      const cachedValue = { data: "cachedData" };
      mockCacheManager.get.mockResolvedValue(cachedValue);

      const result = await service.cacheAside(key, jest.fn(), 60);
      expect(result).toEqual(cachedValue);
      expect(mockCacheManager.get).toHaveBeenCalledWith(key);
    });

    it("should fetch from DB and cache if not found in cache", async () => {
      const key = "testKey";
      const fetchedData = { data: "fetchedData" };

      // Simulate cache miss
      mockCacheManager.get.mockResolvedValue(null);

      // Create a mock fetch function that returns data from "DB"
      const fetchFunction = jest.fn().mockResolvedValue(fetchedData);

      // Run the real cacheAside function
      const result = await service.cacheAside(key, fetchFunction, 60);

      // Check the results
      expect(result).toEqual(fetchedData); // ✅ returned correct data
      expect(fetchFunction).toHaveBeenCalled(); // ✅ fetched from "DB"
      expect(mockCacheManager.set).toHaveBeenCalledWith(key, fetchedData, 60); // ✅ saved to cache
    });
  });

  describe("writeThrough", () => {
    it("should save data to DB and cache it", async () => {
      const key = "testKey";
      const inputData = { name: "test" };
      const savedData = { id: 1, ...inputData };

      // Mock the save function to simulate DB save
      const saveFunction = jest.fn().mockResolvedValue(savedData);

      const result = await service.writeThrough(
        key,
        inputData,
        saveFunction,
        60,
      );

      expect(result).toEqual(savedData); // ✅ returned saved data
      expect(saveFunction).toHaveBeenCalledWith(inputData); // ✅ called save function
      expect(mockCacheManager.set).toHaveBeenCalledWith(key, savedData, 60); // ✅ cached saved data
    });
  });

  describe("readThrough", () => {
    it("should return cached value if available", async () => {
      const key = "testKey";
      const cachedValue = {
        value: { data: "cachedData" },
        timestamp: Date.now(),
      };
      mockCacheManager.get.mockResolvedValue(cachedValue);

      const result = await service.readThrough(key, jest.fn(), 60);
      expect(result).toEqual(cachedValue.value);
      expect(mockCacheManager.get).toHaveBeenCalledWith(key);
    });

    it("should fetch from DB and cache it, if not found in cache", async () => {
      const key = "testKey";
      const fetchedData = { data: "fetchedData" };

      // Simulate cache miss
      mockCacheManager.get.mockResolvedValue(null);

      // Create a mock fetch function that returns data from "DB"
      const fetchFunction = jest.fn().mockResolvedValue(fetchedData);

      // Run the real readThrough function
      const result = await service.readThrough(key, fetchFunction, 60);

      // ✅ Checks
      expect(result).toEqual(fetchedData); // should return what DB gave us
      expect(fetchFunction).toHaveBeenCalled(); // fetchFunction should be used
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        key,
        {
          value: fetchedData,
          timestamp: expect.any(Number), // timestamp should be a number (Date.now())
        },
        70,
      );
    });
  });

  describe("writeBehind", () => {
    it("should cache data and save to DB in background", async () => {
      const key = "testKey";
      const inputData = { name: "test" };
      const savedData = { id: 1, ...inputData };

      const saveFunction = jest.fn().mockResolvedValue(savedData);

      const result = await service.writeBehind(
        key,
        inputData,
        saveFunction,
        60,
      );

      //  Should return data immediately
      expect(result).toEqual(inputData);

      //  Should write to cache
      expect(mockCacheManager.set).toHaveBeenCalledWith(key, inputData, 60);

      //  Wait for the background saveFunction to run
      await new Promise(process.nextTick); // allow microtask to finish

      // Confirm saveFunction eventually runs
      expect(saveFunction).toHaveBeenCalledWith(inputData);
    });

    it("should handle DB save failure gracefully", async () => {
      const key = "testKey";
      const data = { name: "failTest" };
      const error = new Error("DB Save Failed");

      const saveFunction = jest.fn().mockRejectedValue(error);
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      await service.writeBehind(key, data, saveFunction, 60);

      expect(mockCacheManager.set).toHaveBeenCalledWith(key, data, 60);
      await new Promise(process.nextTick); // Let background save run

      expect(saveFunction).toHaveBeenCalledWith(data);
      expect(consoleSpy).toHaveBeenCalledWith(
        "Write-Behind DB save failed:",
        error,
      );

      consoleSpy.mockRestore();
    });

    it("should handle null input data safely", async () => {
      const key = "nullTest";
      const saveFunction = jest.fn();

      await expect(service.writeBehind(key, null, saveFunction)).resolves
        .toBeNull();

      expect(mockCacheManager.set).toHaveBeenCalledWith(key, null, 60);
      await new Promise(process.nextTick);
      expect(saveFunction).toHaveBeenCalledWith(null);
    });

    it("should honor custom TTL value", async () => {
      const key = "ttlTest";
      const data = { name: "ttl" };
      const ttl = 120;

      const saveFunction = jest.fn().mockResolvedValue({ id: 1, ...data });

      await service.writeBehind(key, data, saveFunction, ttl);

      expect(mockCacheManager.set).toHaveBeenCalledWith(key, data, ttl);
    });
  });

  describe("writeAround", () => {    
    it("should write to DB and update cache on next read", async () => {
      const key = "testKey";
      const inputData = { name: "test" };
      const saveFunction = jest.fn().mockResolvedValue(inputData);

      // Call writeAround
      await service.writeAround(key, inputData, saveFunction);

      expect(saveFunction).toHaveBeenCalledWith(inputData);

      // Simulate next read
      mockCacheManager.get.mockResolvedValue(null);
      const fetchFunction = jest.fn().mockResolvedValue(inputData);
      const result = await service.cacheAside(key, fetchFunction, 60);

      expect(mockCacheManager.set).toHaveBeenCalledWith(key, inputData, 60);
      expect(result).toEqual(inputData);
    });

    it("should write to DB and invalidate cache", async () => {
      const key = "testKey";
      const inputData = { name: "test" };
      const savedData = { id: 1, ...inputData };

      // Mock the save function to simulate DB write
      const saveFunction = jest.fn().mockResolvedValue(savedData);

      // Simulate a successful cache delete
      mockCacheManager.del.mockResolvedValue(undefined);

      const result = await service.writeAround(key, inputData, saveFunction);

      expect(result).toEqual(savedData); // ✅ returns DB result
      expect(saveFunction).toHaveBeenCalledWith(inputData); // ✅ writes to DB
      expect(mockCacheManager.del).toHaveBeenCalledWith(key); // ✅ invalidates cache
    });

    it("should handle DB write failure", async () => {
      const key = "testKey";
      const inputData = { name: "test" };

      const saveFunction = jest.fn().mockRejectedValue(new Error("DB error"));

      await expect(service.writeAround(key, inputData, saveFunction)).rejects
        .toThrow("DB error");

      expect(saveFunction).toHaveBeenCalledWith(inputData);
      expect(mockCacheManager.del).not.toHaveBeenCalled(); // cache should not be touched
    });

    it("should handle null input safely", async () => {
      const key = "testKey";
      const saveFunction = jest.fn().mockResolvedValue(null);

      const result = await service.writeAround(key, null, saveFunction);

      expect(result).toBeNull();
      expect(saveFunction).toHaveBeenCalledWith(null);
      expect(mockCacheManager.del).toHaveBeenCalledWith(key);
    });
  });
});
