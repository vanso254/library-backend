import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from 'prisma/generated/prisma';

@Injectable()
export class PrismaService 
  extends PrismaClient 
  implements OnModuleInit, OnModuleDestroy 
{
  async onModuleInit() {
    await this.$connect(); // Connect to DB when module initializes
  }

  async onModuleDestroy() {
    await this.$disconnect(); // Disconnect when app shuts down
  }
}