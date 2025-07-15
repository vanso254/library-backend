import { Module } from '@nestjs/common';
import { PaymentSettingService } from './payment-setting.service';
import { PaymentSettingController } from './payment-setting.controller';

@Module({
  controllers: [PaymentSettingController],
  providers: [PaymentSettingService],
})
export class PaymentSettingModule {}
