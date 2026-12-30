import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateJobDto {
  @ApiProperty({ example: 'Backend Developer' })
  @IsString()
  @IsNotEmpty({ message: 'Judul lowongan wajib diisi' })
  title: string;

  @ApiProperty({ example: 'PT Nusantara Cloud Teknologi' })
  @IsString()
  @IsNotEmpty({ message: 'Nama perusahaan wajib diisi' })
  company: string;

  @ApiPropertyOptional({ example: '/assets/logo.png' })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({ example: 'Jakarta Selatan' })
  @IsString()
  @IsNotEmpty({ message: 'Lokasi lowongan wajib diisi' })
  location: string;

  @ApiPropertyOptional({ example: 'IT' })
  @IsOptional()
  @IsString()
  categoryKey?: string;

  @ApiPropertyOptional({ example: 'Software & AI' })
  @IsOptional()
  @IsString()
  categoryLabel?: string;

  @ApiPropertyOptional({ example: 'Full-time' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ example: 'Rp 14 - 20 Juta' })
  @IsOptional()
  @IsString()
  salary?: string;

  @ApiPropertyOptional({ example: 'Mengembangkan layanan REST API berbasis NestJS.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: '0 Pelamar' })
  @IsOptional()
  @IsString()
  applicants?: string;

  @ApiPropertyOptional({ example: '2027-02-10' })
  @IsOptional()
  @IsString()
  deadline?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isClosed?: boolean;
}
