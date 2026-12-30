import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ParseJobDto {
  @ApiProperty({
    example:
      'Dibutuhkan Backend Developer Full-time Hybrid di Jakarta Selatan gaji 14-20 juta menguasai NestJS dan PostgreSQL.',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'Teks info lowongan tidak boleh kosong.' })
  @MinLength(10, { message: 'Teks terlalu pendek (minimal 10 karakter).' })
  @MaxLength(3000, { message: 'Teks terlalu panjang (maksimal 3000 karakter).' })
  text!: string;
}
