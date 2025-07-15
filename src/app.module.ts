import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { SmartCachingModule } from './smart-caching/smart-caching.module';
import { MembersModule } from './members/members.module';
import { BooksModule } from './books/books.module';

@Module({
  imports: [DatabaseModule, SmartCachingModule, MembersModule, BooksModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
