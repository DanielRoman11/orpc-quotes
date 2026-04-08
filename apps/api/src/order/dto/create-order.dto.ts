import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  Length,
  MinLength,
} from 'class-validator';
import { OrderStatus } from '../entities/order.entity';

export class CreateOrderDto {
  @IsNotEmpty({ message: 'El número de Orden de compra no puede estar vacio' })
  @Length(3, 50, {
    message:
      'El número de Orden de compra debe estar entrer 3 a 50 caracteres.',
  })
  id: string;

  @IsNotEmpty({ message: 'El estatus no puede estar vacio.' })
  @IsEnum(OrderStatus, {
    message: 'El formato de estatus de la Orden de Compra no es valido.',
  })
  status: OrderStatus;

  @IsOptional()
  @IsDateString(
    {},
    {
      message:
        'El formato de fecha para la fecha de la aprobación esta mal, intente usar yyyy-MM-dd.',
    },
  )
  statusChangeAt?: string;

  @IsNotEmpty({ message: 'Lo términos de pago no pueden estar vacios.' })
  @Length(3, 50, {
    message: 'Los términos de pago deben tener entre 3 a 50 caracteres.',
  })
  paymentTerms: string;

  @Transform(({ value }: { value: string }) => Number(value))
  @IsNumber({}, { message: 'El precio total debe ser un número.' })
  @IsPositive({ message: 'El precio total debe ser un número positivo.' })
  totalPrice: string;

  @IsDateString(
    {},
    {
      message:
        'El formato de fecha para la entrega esta mal, intente usar yyyy-MM-dd.',
    },
  )
  deliveryDate: string;

  @IsNotEmpty({ message: 'El lugar de entrega no puede estar vacio.' })
  @Length(3, 255, {
    message: 'El lugar de entrega debe tener entre 3 a 255 caracteres.',
  })
  deliveryLocation: string;

  @IsOptional()
  @MinLength(3, {
    message: 'El tamaño mínimo de las notas debe ser superior a 3 carateres.',
  })
  notes?: string;

  @IsNotEmpty({ message: 'Debe tener el consecutivo de la Cotización' })
  quoteId: string;
}
