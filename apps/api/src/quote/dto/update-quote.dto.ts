import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  ValidateNested,
  ArrayMinSize,
  IsObject,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { Currency, QuoteStatus, ApprovedBy } from '../entities/quote.entity';
import { CreateQuoteItemDto } from './create-quoteItem.dto';
import { CreateClientDto } from '@/client/dto/create-client.dto';

export class UpdateQuoteDto {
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

  @IsOptional()
  @IsString({ message: 'El autor debe ser de tipo texto.' })
  @Length(3, 30, { message: 'El autor debe tener 3 a 20 caracteres.' })
  @Transform(({ value }: { value: string }) => value.toUpperCase())
  author?: string;

  @IsOptional()
  @IsString({ message: 'El anotaciones deben ser de tipo texto.' })
  @Length(3, 250, {
    message: 'El tamaño de las anotaciones debe ser de 3 a 250 caracteres.',
  })
  annotations?: string;

  @IsOptional()
  @IsEnum(Currency, { message: 'El formato de la moneda no es valido.' })
  currency?: Currency;

  @IsOptional()
  @IsEnum(QuoteStatus, {
    message: 'El estado de la cotización no es valido.',
  })
  status?: QuoteStatus;

  @IsOptional()
  @IsEnum(ApprovedBy, { message: 'La persona que aprueba no es válida.' })
  approvedBy?: ApprovedBy;

  @IsOptional()
  @ArrayMinSize(1, {
    message: 'Debe tener por lo menos un item en la cotización.',
  })
  @ValidateNested({ each: true })
  @Type(() => CreateQuoteItemDto)
  items?: CreateQuoteItemDto[];

  @IsOptional()
  @IsObject({ message: 'Este no es un cliente válido.' })
  @ValidateNested()
  @Type(() => CreateClientDto)
  client?: CreateClientDto;

  @IsOptional()
  @IsDateString(
    {},
    {
      message:
        'El formato de fecha para la fecha de creación esta mal intente, usar yyyy-MM-dd.',
    },
  )
  @Transform(({ value }: { value: string }) => value.trim())
  createdAt?: string;
}
