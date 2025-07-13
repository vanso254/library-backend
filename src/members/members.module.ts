import { Module } from '@nestjs/common';
import { MembersService } from './members.service';
import { MembersController } from './members.controller';
import { DatabaseModule } from 'src/database/database.module';
import { SmartCachingModule } from 'src/smart-caching/smart-caching.module';

@Module({
  imports: [DatabaseModule, SmartCachingModule],
  controllers: [MembersController],
  providers: [MembersService],
})
export class MembersModule {}
