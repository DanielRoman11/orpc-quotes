import {
  AttachmentSchema,
  type AttachmentDTO,
  type AttachmentMetadata,
} from "./entities/attachment.ts";
import { QuoteItemSchema, type QuoteItem } from "./entities/quote-item.ts";
import { QuoteSchema, type Quote } from "./entities/quote.ts";

export const QuoteEntities = {
  quote: QuoteSchema,
  quoteItem: QuoteItemSchema,
  attachment: AttachmentSchema,
} as const;

export type { Quote, QuoteItem, AttachmentDTO, AttachmentMetadata };
