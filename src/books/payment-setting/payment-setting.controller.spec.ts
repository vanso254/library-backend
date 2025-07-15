import { Test, TestingModule } from '@nestjs/testing';
import { PaymentSettingController } from './payment-setting.controller';
import { PaymentSettingService } from './payment-setting.service';

describe('PaymentSettingController', () => {
  let controller: PaymentSettingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentSettingController],
      providers: [PaymentSettingService],
    }).compile();

    controller = module.get<PaymentSettingController>(PaymentSettingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
