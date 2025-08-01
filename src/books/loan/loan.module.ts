import { Module } from '@nestjs/common';
import { LoanService } from './loan.service';
import { LoanController } from './loan.controller';
import { SmartCachingModule } from 'src/smart-caching/smart-caching.module';

@Module({
  imports: [SmartCachingModule],
  controllers: [LoanController],
  providers: [LoanService],
})
export class LoanModule {}
