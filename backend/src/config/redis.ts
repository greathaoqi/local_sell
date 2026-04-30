import { createClient } from 'redis';
import { config } from 'dotenv';

config();

const redis = createClient({
  url: process.env.REDIS_URL,
});

redis.on('error', (err) => console.error('Redis Error:', err));

export async function connectRedis() {
  await redis.connect();
  console.log('Redis connected');
}

export async function setCache(key: string, value: unknown, ttlSeconds = 3600) {
  await redis.setEx(key, ttlSeconds, JSON.stringify(value));
}

export async function getCache<T>(key: string): Promise<T | null> {
  const value = await redis.get(key);
  return value ? JSON.parse(value) : null;
}

export async function delCache(key: string) {
  await redis.del(key);
}

export default redis;
