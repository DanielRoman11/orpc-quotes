import { Transform } from 'class-transformer';
import { IsNumber, IsPositive } from 'class-validator';

export class UpdateItemPriceDto {
  @Transform(({ value }) => parseFloat(value))
  @IsNumber({}, { message: 'El precio debe ser un número válido' })
  @IsPositive({ message: 'El precio debe ser mayor a 0' })
  price: number;
}
