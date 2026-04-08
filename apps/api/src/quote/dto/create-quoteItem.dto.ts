import { Transform, Type } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';
import { CreateProductDto } from 'src/product/dto/create-product.dto';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuoteItemDto {
  @ApiProperty({ example: 10, description: 'Cantidad del producto' })
  @Transform(({ value }) => parseFloat(value))
  @IsNumber({}, { message: 'La cantidad debe ser un número válido' })
  @IsPositive({ message: 'La cantidad debe ser mayor a 0' })
  quantity: number;

  @ApiProperty({
    example: 'Hardware',
    description: 'Categoría del ítem',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'La categoría debe ser un texto' })
  @Length(2, 255, {
    message: 'La categoría debe tener de entre 4 a 255 caracteres',
  })
  category?: string;

  @ApiProperty({
    example: 'Ninguna',
    description: 'Notas del ítem',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'La notas deben ser de tipo texto' })
  annotations?: string;

  @ApiProperty({
    example: 1500,
    description: 'Precio unitario',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => (value ? parseFloat(value) : undefined))
  @IsNumber({}, { message: 'El precio debe ser un número válido' })
  @IsPositive({ message: 'El precio debe ser mayor a 0' })
  price?: number;

  @ApiProperty({ type: CreateProductDto, description: 'Datos del producto' })
  @ValidateNested()
  @Type(() => CreateProductDto)
  product: CreateProductDto;
}
