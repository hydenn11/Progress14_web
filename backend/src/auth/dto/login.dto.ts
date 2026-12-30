import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class LoginDto {
  @ApiPropertyOptional({ example: 'hr@google.co.id' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: 'daniramadh47' })
  @IsOptional()
  @IsString()
  identifier?: string;

  @ApiProperty({ example: 'rahasia123' })
  @IsString()
  @IsNotEmpty({ message: 'Password wajib diisi' })
  password: string;
}
