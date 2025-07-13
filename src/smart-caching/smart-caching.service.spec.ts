import { Test, TestingModule } from '@nestjs/testing';
import { SmartCachingService } from './smart-caching.service';

describe('SmartCachingService', () => {
  let service: SmartCachingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SmartCachingService],
    }).compile();

    service = module.get<SmartCachingService>(SmartCachingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
