import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  Length,
} from 'class-validator';
import { PersonType } from '../entities/client.entity';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClientDto {
  @ApiProperty({
    example: 1,
    description: 'ID del cliente (opcional al crear)',
    required: false,
  })
  @IsOptional()
  @Transform(({ value }: { value: any }) => Number(value))
  @IsNumber()
  @IsPositive()
  id?: number;

  @ApiProperty({ example: 'Apple Inc.', description: 'Nombre de la compañía' })
  @IsNotEmpty({ message: 'El nombre de la compañía no puede estar vacio' })
  @Length(3, 50, {
    message: 'El nombre de la compañía debe tener entre 3 a 50 caracteres',
  })
  companyName: string;

  @ApiProperty({
    example: 'john@doe.com',
    description: 'Correo electrónico del cliente',
    required: false,
  })
  @IsOptional()
  @IsEmail({}, { message: 'No es un email válido' })
  email?: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Persona de contacto',
    required: false,
  })
  @IsOptional()
  @Length(3, 50, {
    message: 'El contacto debe tener entre 3 a 50 caracteres',
  })
  contact?: string;

  @ApiProperty({
    enum: PersonType,
    example: PersonType.LEGAL,
    description: 'Tipo de persona',
  })
  @IsOptional()
  @IsEnum(PersonType, {
    message:
      "El tipo del ente no es valido, solo se permite 'Juridica' o 'Natural'",
  })
  personType: PersonType;

  @ApiProperty({
    example: '+57 321 000 0000',
    description: 'Número de teléfono',
    required: false,
  })
  @IsOptional()
  @IsNotEmpty({ message: 'El contacto no puede estar vacio' })
  @Length(3, 50, {
    message: 'El contacto debe tener entre 3 a 50 caracteres',
  })
  phoneNumber?: string;
}
