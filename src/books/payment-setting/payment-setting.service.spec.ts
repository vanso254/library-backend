import { Test, TestingModule } from '@nestjs/testing';
import { PaymentSettingService } from './payment-setting.service';

describe('PaymentSettingService', () => {
  let service: PaymentSettingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PaymentSettingService],
    }).compile();

    service = module.get<PaymentSettingService>(PaymentSettingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
