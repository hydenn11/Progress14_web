import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import {
  CurrentUser,
  type AuthUserPayload,
} from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { JobsService } from './jobs.service.js';
import { CreateJobDto } from './dto/create-job.dto.js';
import { UpdateJobDto } from './dto/update-job.dto.js';

@ApiTags('Jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Get('statistics')
  @ApiOperation({ summary: 'Ringkasan jumlah lowongan aktif dan tutup' })
  getStatistics() {
    return this.jobsService.getStatistics();
  }

  @Get()
  @ApiOperation({ summary: 'Daftar lowongan kerja dengan filter opsional' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'categoryKey', required: false })
  @ApiQuery({ name: 'type', required: false })
  findAll(
    @Query('search') search?: string,
    @Query('categoryKey') categoryKey?: string,
    @Query('type') type?: string,
  ) {
    return this.jobsService.findAll(search, categoryKey, type);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ambil detail satu lowongan berdasarkan ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.jobsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PERUSAHAAN)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Tambah lowongan kerja baru (khusus Perusahaan)' })
  create(
    @Body() createJobDto: CreateJobDto,
    @CurrentUser() user: AuthUserPayload,
  ) {
    return this.jobsService.create(createJobDto, user.companyId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PERUSAHAAN)
  @ApiBearerAuth()
  @Put(':id')
  @ApiOperation({ summary: 'Perbarui data lowongan kerja (khusus Perusahaan)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateJobDto: UpdateJobDto,
    @CurrentUser() user: AuthUserPayload,
  ) {
    return this.jobsService.update(id, updateJobDto, user.companyId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PERUSAHAAN)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Hapus lowongan kerja (khusus Perusahaan)' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUserPayload,
  ) {
    return this.jobsService.remove(id, user.companyId);
  }
}
