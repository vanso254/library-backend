import { Inject, Injectable } from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "@nestjs/cache-manager";

@Injectable()
export class SmartCachingService {
    constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

    // Background refresh
    private async refresh<T>(
        key: any,
        fetchFn: () => Promise<T>,
        ttl: number,
    ) {
        const data = await fetchFn();
        await this.cacheManager.set(
            key,
            { value: data, timestamp: Date.now() },
            ttl,
        );
    }

    // Cache aside strategy: Fetch from cache, if not found, fetch from DB and cache it
    async cacheAside<T>(
        key: any,
        fetchFunction: () => Promise<T>,
        ttl: number = 60,
    ): Promise<T> {
        const cachedValue = await this.cacheManager.get<T>(key);
        if (cachedValue) {
            return cachedValue;
        }

        const data = await fetchFunction();
        await this.cacheManager.set(key, data, ttl);
        return data;
    }

    // Write through strategy: Write to cache and DB simultaneously
    async writeThrough<TInput, TOutput>(
        key: any,
        data: TInput,
        saveFunction: (data: TInput) => Promise<TOutput>,
        ttl: number = 60,
    ): Promise<TOutput> {
        // 1. Persist to DB and capture the saved entity
        const saved = await saveFunction(data);
        // 2. Cache that entity
        await this.cacheManager.set(key, saved, ttl);
        // 3. Return the real saved entity so the controller can see IDs, timestamps, etc.
        return saved;
    }

    // Read through strategy: Fetch from cache, if not found, fetch from DB and cache it
    async readThrough<T>(
        key: any,
        fetchFunction: () => Promise<T>,
        ttl: number = 60,
        staleTtl = 10,
    ): Promise<T> {
        const cachedValue = await this.cacheManager.get<T>(key);
        if (cachedValue) {
            const now = Date.now();

            // cachedValue is { value: T, timestamp: number }
            const isFresh = now - (cachedValue as any).timestamp < ttl * 1000;

            if (isFresh) {
                return (cachedValue as any).value;
            }

            // stale: return old value quickly, refresh in background
            this.refresh(key, fetchFunction, ttl).catch(() => null);
            return (cachedValue as any).value;
        }

        const data = await fetchFunction();
        await this.cacheManager.set(
            key,
            { value: data, timestamp: Date.now() },
            ttl + staleTtl,
        );
        return data;
    }

    // Write-Behind: Cache first, write to DB in background
    async writeBehind<T>(
        key: any,
        data: T,
        saveFunction: (data: T) => Promise<any>,
        ttl: number = 60,
    ): Promise<T> {
        await this.cacheManager.set(key, data, ttl);

        try {
            const result = saveFunction(data);

            if (
                result && typeof result.then === "function" &&
                typeof result.catch === "function"
            ) {
                result.catch((err: any) => {
                    console.error("Write-Behind DB save failed:", err);
                });
            }
        } catch (err) {
            console.error("Write-Behind DB save threw synchronously:", err);
        }

        return data;
    }

    // Write-Around: Write to DB only; cache gets updated on next read
    async writeAround<T>(
        key: string,
        data: T,
        saveFn: (data: T) => Promise<any>,
    ): Promise<T> {
        // 1. Write to DB directly
        const saved = await saveFn(data);

        // 2. Invalidate cache (optional)
        try {
            await this.cacheManager.del(key);
        } catch (error) {
            console.error("Cache invalidation failed:", error);
        }
        return saved;
    }

    // Cache invalidation: Remove from cache
    async invalidate(key: any) {
        await this.cacheManager.del(key);
    }
}
