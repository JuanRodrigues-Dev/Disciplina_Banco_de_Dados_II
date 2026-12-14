import { createClient } from 'redis';

let redisClient = null;

export async function connectRedis(url) {
  if (!url) {
    console.log('REDIS_URL não definida; rate limit em Redis desabilitado.');
    return null;
  }

  const client = createClient({ url });
  client.on('error', (err) => {
    console.error('Erro na conexão com o Redis:', err.message);
  });

  try {
    await client.connect();
    redisClient = client;
    console.log('Conectado com o Redis');
    return redisClient;
  } catch (err) {
    console.error('Não foi possível conectar ao Redis. Seguindo sem rate limit:', err.message);
    return null;
  }
}

export function getRedisClient() {
  return redisClient?.isOpen ? redisClient : null;
}

export async function disconnectRedis() {
  if (redisClient?.isOpen) {
    await redisClient.quit();
    redisClient = null;
    console.log('Conexão com o Redis encerrada');
  }
}
