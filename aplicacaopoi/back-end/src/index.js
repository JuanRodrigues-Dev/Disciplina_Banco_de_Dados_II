import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './database/mongoose.js';
import { connectRedis, disconnectRedis } from './database/redis.js';

async function bootstrap() {
  await Promise.all([
    connectDatabase(env.MONGO_URI),
    connectRedis(env.REDIS_URL),
  ]);

  const app = createApp({
    corsOrigin: env.CORS_ORIGIN,
    rateLimitMax: env.RATE_LIMIT_MAX,
    rateLimitWindowSeconds: env.RATE_LIMIT_WINDOW_SECONDS,
  });

  const server = app.listen(env.API_PORT, () => {
    console.log(`Aplicação rodando na porta ${env.API_PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`Recebido ${signal}. Encerrando servidor...`);
    server.close(async () => {
      await Promise.all([disconnectDatabase(), disconnectRedis()]);
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  console.error('Falha ao iniciar a aplicação:', error);
  process.exit(1);
});
