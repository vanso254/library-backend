import { Injectable } from '@nestjs/common';
// import { CreatePublisherDto } from './dto/create-publisher.dto';
// import { UpdatePublisherDto } from './dto/update-publisher.dto';
import { DatabaseService } from 'src/database/database.service';
import { Prisma } from 'prisma/generated/prisma';
import { SmartCachingService } from 'src/smart-caching/smart-caching.service';
import { ConflictException } from '@nestjs/common';

@Injectable()
export class PublisherService {
  constructor(private readonly cache: SmartCachingService,
              private readonly databaseService: DatabaseService) {}

  create(createPublisherDto: Prisma.PublisherCreateInput) {
    const cacheKey = `publisher:create:${createPublisherDto.email}`;
    try {
      const publisher = this.cache.writeThrough(
        cacheKey,
        createPublisherDto,
        (data) => this.databaseService.publisher.create({ data }),
        300,
      );
      return publisher;
    } catch (error) {
      if (error.code === "P2002") {
        throw new ConflictException("A publisher with that ID already exists.");
      }
      throw error;
    }
  }

  findAll() {
    return this.cache.cacheAside(
      "publishers:all",
      () => this.databaseService.publisher.findMany(),
      60, // Cache for 1 minute
    );
  }

  findOne(id: number) {
    return this.cache.cacheAside(
      `publisher:${id}`,
      () => this.databaseService.publisher.findUnique({ where: { id } }),
      60, // Cache for 1 minute
    );
  }

  update(id: number, updatePublisherDto: Prisma.PublisherUpdateInput) {
    const cacheKey = `publisher:update:${id}`;
    return this.cache.writeThrough(
      cacheKey,
      updatePublisherDto,
      (data) => this.databaseService.publisher.update({ where: { id }, data }),
      300,
    );
  }

  async remove(id: number) {
    await this.databaseService.publisher.delete({ where: { id } });
    await this.cache.invalidate(`publisher:create:${id}`);
  }
}
