import { Module } from '@nestjs/common';
import { PublisherService } from './publisher.service';
import { PublisherController } from './publisher.controller';
import { SmartCachingService } from 'src/smart-caching/smart-caching.service';
import { SmartCachingModule } from 'src/smart-caching/smart-caching.module';

@Module({
  imports: [SmartCachingModule],
  controllers: [PublisherController],
  providers: [PublisherService],
})
export class PublisherModule {}
