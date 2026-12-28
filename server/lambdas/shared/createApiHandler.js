import serverless from "serverless-http";
import { connectDB } from "../../config/db.js";
import { connectRedis } from "../../config/redis.js";
import { initializeRedisindex } from "../../utils/authUtils.js";

export function createApiHandler(app) {
  const serverlessHandler = serverless(app);

  return async (event, context) => {
    context.callbackWaitsForEmptyEventLoop = false;
    await Promise.all([connectDB(), connectRedis()]);
    await initializeRedisindex();
    return serverlessHandler(event, context);
  };
}
