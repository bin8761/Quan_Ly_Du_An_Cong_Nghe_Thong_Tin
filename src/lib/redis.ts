import IORedis from "ioredis";
import { getRedisConfig } from "../config/redisConfig";

let client: IORedis | null = null;

export function getRedisClient(): IORedis {
  if (client) {
    return client;
  }

  const config = getRedisConfig();
  client = new IORedis(config.url, {
    lazyConnect: true
  });

  client.on("error", (error) => {
    console.error("[redis] Connection error", error);
  });

  return client;
}

export default getRedisClient();
