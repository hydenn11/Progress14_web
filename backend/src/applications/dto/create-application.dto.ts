import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateApplicationDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt({ message: 'jobId harus berupa angka bulat' })
  @Min(1, { message: 'jobId tidak valid' })
  jobId: number;

  @ApiPropertyOptional({ example: 'Andini Putri' })
  @IsOptional()
  @IsString()
  candidateName?: string;

  @ApiPropertyOptional({ example: 'andini@gmail.com' })
  @IsOptional()
  @IsEmail({}, { message: 'Format email kandidat tidak valid' })
  candidateEmail?: string;

  @ApiPropertyOptional({ example: '081234567890' })
  @IsOptional()
  @IsString()
  candidatePhone?: string;

  @ApiPropertyOptional({ example: 'CV_Andini.pdf' })
  @IsOptional()
  @IsString()
  resumeName?: string;

  @ApiPropertyOptional({ example: 'Tertarik melamar posisi Backend Developer.' })
  @IsOptional()
  @IsString()
  coverLetter?: string;

  @ApiPropertyOptional({ example: 'https://github.com/andiniputri' })
  @IsOptional()
  @IsString()
  portfolioUrl?: string;

  @ApiPropertyOptional({ example: 'Rp 15 Juta' })
  @IsOptional()
  @IsString()
  expectedSalary?: string;
}
