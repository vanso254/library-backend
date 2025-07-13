import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { SmartCachingService } from './smart-caching.service';
import * as redisStore from 'cache-manager-ioredis';
import { ConfigModule, ConfigService } from '@nestjs/config';


@Module({
  imports: [
    ConfigModule,
    CacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        store: redisStore,
        url: configService.get<string>('REDIS_URL', 'redis://localhost:6379'),
        password: configService.get<string>('REDIS_PASSWORD', ''),
        port: configService.get<number>('REDIS_PORT', 6379),
        ttl: configService.get<number>('CACHE_TTL', 60),
      }),
    }),
  ],
  providers: [SmartCachingService],
  exports: [SmartCachingService],
})
export class SmartCachingModule {}
