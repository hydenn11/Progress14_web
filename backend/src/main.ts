import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupApp } from './app.setup.js';
import { getJwtSecret, getRequiredEnv } from './config/env.config.js';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  getRequiredEnv('DATABASE_URL');
  getJwtSecret();

  const app = await NestFactory.create(AppModule);
  const { port, host } = setupApp(app);

  await app.listen(port, host);
  logger.log(`Server backend jalan di ${host}:${port}`);
}
await bootstrap();
