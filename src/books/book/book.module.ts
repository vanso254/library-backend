import { Module } from "@nestjs/common";
import { BookService } from "./book.service";
import { BookController } from "./book.controller";
import { SmartCachingModule } from "src/smart-caching/smart-caching.module";

@Module({
  imports: [SmartCachingModule],
  controllers: [BookController],
  providers: [BookService],
})
export class BookModule {}
