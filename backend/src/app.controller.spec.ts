import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

describe('AppController', () => {
  let appController: AppController;
  let queryRawMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    queryRawMock = vi.fn().mockResolvedValue([{ '?column?': 1 }]);

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: PrismaService,
          useValue: {
            $queryRaw: queryRawMock,
          },
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('GET / mengembalikan Hello World!', () => {
    expect(appController.getHello()).toBe('Hello World!');
  });

  it('GET /health mengembalikan status ok saat koneksi database normal', async () => {
    const res = await appController.getHealth();
    expect(res.status).toBe('ok');
    expect(res.database).toBe('connected');
    expect(typeof res.timestamp).toBe('string');
  });

  it('GET /health melempar 503 kalau query database gagal', async () => {
    queryRawMock.mockRejectedValueOnce(new Error('DB unreachable'));
    await expect(appController.getHealth()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
