import { Injectable } from "@nestjs/common";
// import { CreateMemberDto } from './dto/create-member.dto';
// import { UpdateMemberDto } from './dto/update-member.dto';
import { SmartCachingService } from "src/smart-caching/smart-caching.service";
import { DatabaseService } from "src/database/database.service";
import { Prisma } from "prisma/generated/prisma";
import { ConflictException } from "@nestjs/common";

@Injectable()
export class MembersService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly cache: SmartCachingService,
  ) {}

  async create(createDto: Prisma.MemberCreateInput) {
    const cacheKey = `member:create:${createDto.email}`;
    try {
      const member = await this.cache.writeThrough(
        cacheKey,
        createDto,
        (data) => this.databaseService.member.create({ data }),
        300, // maybe a longer TTL for newly created members
      );
      return member;
    } catch (e: any) {
      if (e.code === "P2002") {
        // Prisma’s unique‐constraint error
        throw new ConflictException(
          "A member with that email already exists.",
        );
      }
      throw e;
    }
  }

  async findAll() {
    return this.cache.cacheAside(
      "members:all",
      () => this.databaseService.member.findMany(),
      60, // Cache for 1 minute
    );
  }

  async findOne(id: number) {
    return this.cache.cacheAside(
      `members:${id}`,
      () => this.databaseService.member.findUnique({ where: { id } }),
      60, // Cache for 1 minute
    );
  }

  async update(id: number, updateMemberDto: Prisma.MemberUpdateInput) {
    try {
      const cacheKey = `member:${id}`;
      const existingMember = await this.cache.cacheAside(
        cacheKey, // cache key
        () =>
          this.databaseService.member.findUnique({
            where: { id },
          }), // fetchFn
        300, // TTL: 5 minutes
      );
      if (!existingMember) {
        throw new Error(`Member with ID ${id} not found`);
      }
      return this.cache.writeThrough(
        `member:update:${id}`,
        updateMemberDto,
        (data) =>
          this.databaseService.member.update({
            where: { id },
            data,
          }),
        60, // Cache for 1 minute
      );
    } catch (error) {
      throw new Error(`Error checking member existence: ${error.message}`);
    }
  }

  remove(id: number) {
    return `This action removes a #${id} member`;
  }
}
