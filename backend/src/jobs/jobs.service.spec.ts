import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JobsService } from './jobs.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('JobsService', () => {
  let service: JobsService;
  let prismaMock: {
    job: {
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    prismaMock = {
      job: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        count: vi.fn(),
      },
    };
    service = new JobsService(prismaMock as unknown as PrismaService);
  });

  it('mengembalikan daftar lowongan beserta total data', async () => {
    const mockJobs = [{ id: 1, title: 'Frontend Developer', company: 'AYOKERJA' }];
    prismaMock.job.findMany.mockResolvedValue(mockJobs);

    const result = await service.findAll('Frontend', 'IT', 'Full-time');

    expect(result.statusCode).toBe(200);
    expect(result.total).toBe(1);
    expect(result.data).toEqual(mockJobs);
    expect(prismaMock.job.findMany).toHaveBeenCalledTimes(1);
  });

  it('melempar NotFoundException kalau ID lowongan tidak ditemukan', async () => {
    prismaMock.job.findUnique.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('membuat lowongan baru lengkap dengan relasi companyId', async () => {
    const created = {
      id: 1,
      title: 'Backend Dev',
      company: 'PT Maju',
      location: 'Jakarta',
      companyId: 3,
    };
    prismaMock.job.create.mockResolvedValue(created);

    const result = await service.create(
      {
        title: 'Backend Dev',
        company: 'PT Maju',
        location: 'Jakarta',
      },
      3,
    );

    expect(result.statusCode).toBe(201);
    expect(result.data).toEqual(created);
    expect(prismaMock.job.create).toHaveBeenCalledTimes(1);
  });

  it('menolak perubahan lowongan milik perusahaan lain dengan ForbiddenException', async () => {
    prismaMock.job.findUnique.mockResolvedValue({
      id: 5,
      title: 'Cloud Architect',
      companyId: 1,
    });

    await expect(
      service.update(5, { isClosed: true }, 99),
    ).rejects.toThrow(ForbiddenException);
  });

  it('mengembalikan ringkasan jumlah lowongan aktif dan tutup', async () => {
    prismaMock.job.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(7)
      .mockResolvedValueOnce(3);

    const result = await service.getStatistics();

    expect(result.statusCode).toBe(200);
    expect(result.data).toEqual({
      totalJobs: 10,
      activeJobs: 7,
      closedJobs: 3,
    });
  });
});
