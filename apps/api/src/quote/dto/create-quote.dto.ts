import {
  ArrayMinSize,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';
import { Currency, QuoteStatus, ApprovedBy } from '../entities/quote.entity';
import { Transform, Type } from 'class-transformer';
import { CreateClientDto } from '@/client/dto/create-client.dto';
import { CreateQuoteItemDto } from './create-quoteItem.dto';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuoteDto {
  @ApiProperty({
    example: '2025-12-31',
    description: 'Fecha de expiración (yyyy-MM-dd)',
    required: false,
  })
  @IsOptional()
  @IsDateString(
    {},
    {
      message:
        'El formato de fecha para la fecha de expiración esta mal intente, usar yyyy-MM-dd.',
    },
  )
  @Transform(({ value }: { value: string }) => value.trim())
  expireDate?: string;

  @ApiProperty({ example: 'JOHN DOE', description: 'Nombre del autor' })
  @IsNotEmpty({ message: 'El autor no puede estar vacio.' })
  @IsString({ message: 'El autor debe ser de tipo texto.' })
  @Length(3, 30, { message: 'El autor debe tener 3 a 20 caracteres.' })
  @Transform(({ value }: { value: string }) => value.toUpperCase())
  author: string;

  @ApiProperty({
    example: 'Notas adicionales',
    description: 'Anotaciones de la cotización',
    required: false,
  })
  @IsOptional()
  @IsNotEmpty({ message: 'Las anotaciones no pueden estar vacías.' })
  @IsString({ message: 'El anotaciones deben ser de tipo texto.' })
  @Length(3, 250, {
    message: 'El tamaño de las anotaciones debe ser de 3 a 250 caracteres.',
  })
  annotations?: string;

  @ApiProperty({
    enum: Currency,
    example: Currency.peso,
    description: 'Moneda de la cotización',
  })
  @IsNotEmpty({ message: 'La moneda no puede estar vacio.' })
  @IsEnum(Currency, { message: 'El formato de la moneda no es valido.' })
  currency: Currency;

  @ApiProperty({
    enum: QuoteStatus,
    example: QuoteStatus.ongoing,
    description: 'Estado de la cotización',
    required: false,
  })
  @IsOptional()
  @IsEnum(QuoteStatus, {
    message: 'El estado de la cotización no es valido.',
  })
  status?: QuoteStatus;

  @ApiProperty({
    enum: ApprovedBy,
    example: ApprovedBy.technicalManagement,
    description: 'Quién aprueba',
    required: false,
  })
  @IsOptional()
  @IsEnum(ApprovedBy, { message: 'La persona que aprueba no es válida.' })
  approvedBy?: ApprovedBy;

  @ApiProperty({
    type: [CreateQuoteItemDto],
    description: 'Ítems de la cotización',
  })
  @ArrayMinSize(1, {
    message: 'Debe tener por lo menos un item en la cotización.',
  })
  @ValidateNested({ each: true })
  @Type(() => CreateQuoteItemDto)
  items: CreateQuoteItemDto[];

  @ApiProperty({ type: CreateClientDto, description: 'Datos del cliente' })
  @IsNotEmpty({ message: 'El cliente no puede estar vacio' })
  @IsObject({ message: 'Este no es un cliente válido.' })
  @ValidateNested()
  @Type(() => CreateClientDto)
  client: CreateClientDto;

  @ApiProperty({
    example: '2025-01-01',
    description: 'Fecha de creación',
    required: false,
  })
  @IsOptional()
  @IsDateString(
    {},
    {
      message:
        'El formato de fecha para la fecha de creación esta mal intente, usar yyyy-MM-dd.',
    },
  )
  @Transform(({ value }: { value: string }) => value.trim())
  createdAt: string;
}
