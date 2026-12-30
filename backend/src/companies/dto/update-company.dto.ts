import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateCompanyDto {
  @ApiPropertyOptional({ example: 'PT Nusantara Cloud Teknologi' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'Teknologi Informasi' })
  @IsOptional()
  @IsString()
  industry?: string;

  @ApiPropertyOptional({ example: 'Jakarta Selatan' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ example: 'https://nusantaracloud.co.id' })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional({ example: '/assets/logo.png' })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiPropertyOptional({ example: 'Perusahaan pengembang solusi cloud.' })
  @IsOptional()
  @IsString()
  description?: string;
}
