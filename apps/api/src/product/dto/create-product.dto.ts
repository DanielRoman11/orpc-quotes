import { Transform } from 'class-transformer';
import { IsOptional, IsPositive, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({
    example: 1,
    description: 'ID del producto (opcional)',
    required: false,
  })
  @IsOptional()
  @IsPositive({ message: 'El Id del producto debe ser positivo' })
  id?: number;

  @ApiProperty({
    example: 'Monitor 24 pulgadas',
    description: 'Descripción del producto',
  })
  @Length(5, undefined, {
    message: 'La descripción debe tener al menos 5 caracteres',
  })
  @Transform(({ value }: { value: string }) => value.trim())
  description: string;

  @ApiProperty({ example: 'UND', description: 'Unidad de medida' })
  @Length(1, 20, { message: 'La unidad debe estar entre 1 y 20 caracteres' })
  @Transform(({ value }: { value: string }) => value.trim())
  unit: string;
}
