import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { getAiConfig } from './config/env.config.js';
import { PrismaService } from './prisma/prisma.service.js';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  getHello(): string {
    return 'Hello World!';
  }

  async getHealth() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        database: 'connected',
        aiConfigured: Boolean(getAiConfig().apiKey),
        timestamp: new Date().toISOString(),
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'error',
        database: 'disconnected',
        aiConfigured: Boolean(getAiConfig().apiKey),
        timestamp: new Date().toISOString(),
      });
    }
  }
}
