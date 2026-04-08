import { PartialType } from '@nestjs/mapped-types';
import { CreateQuoteItemDto } from './create-quoteItem.dto';

export class UpdateQuoteItemDto extends PartialType(CreateQuoteItemDto) {}
