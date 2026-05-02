import { oc } from "@orpc/contract";
import {
  AttachmentSchema,
  CreateQuoteInputSchema,
  FindAllQuotesInputSchema,
  GetItemsWithoutPriceInputSchema,
  ManualLinkAttachmentInputSchema,
  RemoveQuoteInputSchema,
  QuoteItemSchema,
  QuoteSchema,
  UpdateItemPriceInputSchema,
  UploadAttachmentInputSchema,
  UpdateQuoteInputSchema,
  FindQuoteInputSchema,
} from "../schemas/index.ts";
import z from "zod";

const QuoteItemSummarySchema = QuoteItemSchema.omit({ product: true });

export const QuoteListOutputSchema = z.object({
  data: z.array(
    QuoteSchema.omit({ items: true }).extend({
      items: z.array(QuoteItemSummarySchema),
    }),
  ),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});

export type QuoteListOutput = z.infer<typeof QuoteListOutputSchema>;

const RemoveQuoteOutputSchema = z.object({
  raw: z.unknown(),
  affected: z.number().nullable().optional(),
});

const UpdateItemPriceOutputSchema = z.object({
  message: z.string(),
  item: QuoteItemSummarySchema,
  totalPrice: z.number(),
});

const ItemsWithoutPriceOutputSchema = z.object({
  quoteId: z.string(),
  data: z.array(QuoteItemSummarySchema),
  count: z.number(),
  totalItems: z.number(),
});

export const createQuoteContract = oc
  .route({
    method: "POST",
    path: "/quote",
    summary: "Crea una nueva cotización",
    tags: ["Quote"],
  })
  .input(CreateQuoteInputSchema)
  .output(QuoteSchema);

export const listQuoteContract = oc
  .route({
    method: "GET",
    path: "/quote",
    summary: "Obtiene todas las cotizaciones con filtros",
    tags: ["Quote"],
  })
  .input(FindAllQuotesInputSchema)
  .output(QuoteListOutputSchema)
  .errors({ NOT_FOUND: { data: z.object({ message: z.string() })}});

export const findQuoteContract = oc.input(FindQuoteInputSchema).route({
  method: "GET",
  path: "/quote/{id}",
  summary: "Obtiene una cotización por su ID (UUID/Consecutivo)",
  tags: ["Quote"],
}).output(QuoteSchema);

export const updateQuoteContract = oc.input(UpdateQuoteInputSchema).route({
  method: "PATCH",
  path: "/quote/{id}",
  summary: "Actualiza una cotización existente",
  tags: ["Quote"],
}).output(QuoteSchema);

export const removeQuoteContract = oc.input(RemoveQuoteInputSchema).route({
  method: "DELETE",
  path: "/quote/{id}",
  summary: "Elimina una cotización",
  tags: ["Quote"],
}).output(RemoveQuoteOutputSchema);

export const updateItemPriceContract = oc
  .input(UpdateItemPriceInputSchema)
  .route({
    method: "PATCH",
    path: "/quote/{id}/items/{itemId}/price",
    summary: "Actualiza el precio de un ítem en una cotización",
    tags: ["Quote"],
  })
  .output(UpdateItemPriceOutputSchema);

export const getItemsWithoutPriceContract = oc
  .input(GetItemsWithoutPriceInputSchema)
  .route({
    method: "GET",
    path: "/quote/{id}/items/without-price",
    summary: "Obtiene ítems sin precio de una cotización",
    tags: ["Quote"],
  })
  .output(ItemsWithoutPriceOutputSchema);

export const uploadAttachmentContract = oc
  .input(UploadAttachmentInputSchema)
  .route({
    method: "POST",
    path: "/quote/{id}/attachments/upload",
    summary: "Sube un archivo adjunto y devuelve su metadata",
    tags: ["Quote"],
  })
  .output(AttachmentSchema);

export const manualLinkAttachmentContract = oc
  .input(ManualLinkAttachmentInputSchema)
  .route({
    method: "POST",
    path: "/quote/{id}/attachments/link",
    summary: "Registra un enlace manual como adjunto",
    tags: ["Quote"],
  })
  .output(AttachmentSchema);
