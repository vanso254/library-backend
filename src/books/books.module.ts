import { Module } from '@nestjs/common';
import { BookModule } from './book/book.module';
import { LoanModule } from './loan/loan.module';
import { PaymentSettingModule } from './payment-setting/payment-setting.module';
import { PublisherModule } from './publisher/publisher.module';

@Module({
  imports: [BookModule, LoanModule, PaymentSettingModule, PublisherModule]
})
export class BooksModule {}
