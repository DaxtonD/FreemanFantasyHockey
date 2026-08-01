import { Redis } from 'ioredis';

/** BullMQ requires maxRetriesPerRequest: null so its blocking commands never time out early. */
export function createBullMqConnection(redisUrl: string): Redis {
  return new Redis(redisUrl, { maxRetriesPerRequest: null });
}
