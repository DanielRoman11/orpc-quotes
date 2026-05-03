import z from "zod/v4";
export * from "./inputs/date-input.ts";
export * from "./inputs/product-input.ts";
export * from "./inputs/quote-item-input.ts";
export * from "./inputs/adjustment-input.ts";

import {
  FindQuoteInputSchema,
  type FindQuoteInput,
} from "./inputs/find-quote.ts";
import {
  CreateQuoteInputSchema,
  type CreateQuoteInput,
} from "./inputs/create-quote.ts";
import {
  UpdateQuoteInputSchema,
  type UpdateQuoteInput,
} from "./inputs/update-quote.ts";
import {
  FindAllQuotesInputSchema,
  type FindAllQuotesInput,
} from "./inputs/find-all-quotes.ts";
import {
  RemoveQuoteInputSchema,
  type RemoveQuoteInput,
} from "./inputs/remove-quote.ts";
import {
  UpdateItemPriceInputSchema,
  type UpdateItemPriceInput,
} from "./inputs/update-item-price.ts";
import {
  GetItemsWithoutPriceInputSchema,
  type GetItemsWithoutPriceInput,
} from "./inputs/get-items-without-price.ts";
import {
  UploadAttachmentInputSchema,
  type UploadAttachmentInput,
} from "./inputs/upload-attachment.ts";
import {
  ManualLinkAttachmentInputSchema,
  type ManualLinkAttachmentInput,
} from "./inputs/manual-link-attachment.ts";

export const QuoteInputs = {
  findQuote: FindQuoteInputSchema,
  createQuote: CreateQuoteInputSchema,
  updateQuote: UpdateQuoteInputSchema,
  findAllQuotes: FindAllQuotesInputSchema,
  removeQuote: RemoveQuoteInputSchema,
  updateItemPrice: UpdateItemPriceInputSchema,
  getItemsWithoutPrice: GetItemsWithoutPriceInputSchema,
  uploadAttachment: UploadAttachmentInputSchema,
  manualLinkAttachment: ManualLinkAttachmentInputSchema,
} as const;

export type {
  FindQuoteInput,
  CreateQuoteInput,
  UpdateQuoteInput,
  FindAllQuotesInput,
  RemoveQuoteInput,
  UpdateItemPriceInput,
  GetItemsWithoutPriceInput,
  UploadAttachmentInput,
  ManualLinkAttachmentInput,
};
