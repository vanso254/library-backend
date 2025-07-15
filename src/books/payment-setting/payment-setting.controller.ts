import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PaymentSettingService } from './payment-setting.service';
import { CreatePaymentSettingDto } from './dto/create-payment-setting.dto';
import { UpdatePaymentSettingDto } from './dto/update-payment-setting.dto';

@Controller('payment-setting')
export class PaymentSettingController {
  constructor(private readonly paymentSettingService: PaymentSettingService) {}

  @Post()
  create(@Body() createPaymentSettingDto: CreatePaymentSettingDto) {
    return this.paymentSettingService.create(createPaymentSettingDto);
  }

  @Get()
  findAll() {
    return this.paymentSettingService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentSettingService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePaymentSettingDto: UpdatePaymentSettingDto) {
    return this.paymentSettingService.update(+id, updatePaymentSettingDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.paymentSettingService.remove(+id);
  }
}
