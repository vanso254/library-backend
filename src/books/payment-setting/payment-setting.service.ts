import { Injectable } from '@nestjs/common';
import { CreatePaymentSettingDto } from './dto/create-payment-setting.dto';
import { UpdatePaymentSettingDto } from './dto/update-payment-setting.dto';

@Injectable()
export class PaymentSettingService {
  create(createPaymentSettingDto: CreatePaymentSettingDto) {
    return 'This action adds a new paymentSetting';
  }

  findAll() {
    return `This action returns all paymentSetting`;
  }

  findOne(id: number) {
    return `This action returns a #${id} paymentSetting`;
  }

  update(id: number, updatePaymentSettingDto: UpdatePaymentSettingDto) {
    return `This action updates a #${id} paymentSetting`;
  }

  remove(id: number) {
    return `This action removes a #${id} paymentSetting`;
  }
}
