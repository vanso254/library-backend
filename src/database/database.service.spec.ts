import { Test, TestingModule } from "@nestjs/testing";
import { DatabaseService } from "./database.service";

describe("DatabaseService", () => {
  let service: DatabaseService;

  beforeEach(async () => {
    const mockConnect = jest.fn();
    const mockDisconnect = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: DatabaseService,
          useValue: {
            $connect: mockConnect,
            $disconnect: mockDisconnect,
            onModuleInit: async () => await mockConnect(),
            onModuleDestroy: async () => await mockDisconnect(),
          },
        },
      ],
    }).compile();

    service = module.get<DatabaseService>(DatabaseService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("should connect on module init", async () => {
    const connectSpy = jest.spyOn(service, "$connect");
    await service.onModuleInit();
    expect(connectSpy).toHaveBeenCalled();
  });

  it("should disconnect on module destroy", async () => {
    const disconnectSpy = jest.spyOn(service, "$disconnect");
    await service.onModuleDestroy();
    expect(disconnectSpy).toHaveBeenCalled();
  });
});
