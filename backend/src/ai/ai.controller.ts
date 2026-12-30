import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { AiService } from './ai.service.js';
import { ParseJobDto } from './dto/parse-job.dto.js';

@ApiTags('AI')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('parse-job')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PERUSAHAAN)
  @ApiOperation({ summary: 'Ekstrak teks bebas lowongan menjadi draf terstruktur' })
  async parseJob(@Body() dto: ParseJobDto) {
    return this.aiService.parseJobPosting(dto.text);
  }
}
