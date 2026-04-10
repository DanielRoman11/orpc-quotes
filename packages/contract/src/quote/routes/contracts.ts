import { oc } from "@orpc/contract";
import {
  AttachmentSchema,
  ManualLinkAttachmentInputSchema,
  UploadAttachmentInputSchema,
  CreateQuoteInputSchema,
  FindAllQuotesInputSchema,
  FindQuoteInputSchema,
  UpdateQuoteInputSchema,
} from "../schemas/index.ts";
import z from "zod";

export const createQuoteContract = oc
  .route({
    method: "POST",
    path: "/quote",
    summary: "Crea una nueva cotización",
    tags: ["Quote"],
  })
  .input(CreateQuoteInputSchema);

export const listQuoteContract = oc
  .route({
    method: "GET",
    path: "/quote",
    summary: "Obtiene todas las cotizaciones con filtros",
    tags: ["Quote"],
  })
  .input(FindAllQuotesInputSchema)
  .errors({ NOT_FOUND: { data: z.object({ message: z.string() }) } });

export const findQuoteContract = oc.input(FindQuoteInputSchema).route({
  method: "GET",
  path: "/quote/{id}",
  summary: "Obtiene una cotización por su ID (UUID/Consecutivo)",
  tags: ["Quote"],
});

export const updateQuoteContract = oc.input(UpdateQuoteInputSchema).route({
  method: "PATCH",
  path: "/quote/{id}",
  summary: "Actualiza una cotización existente",
  tags: ["Quote"],
});

export const removeQuoteContract = oc
  .input(z.object({ id: z.string().min(1) }))
  .route({
    method: "DELETE",
    path: "/quote/{id}",
    summary: "Elimina una cotización",
    tags: ["Quote"],
  });

export const updateItemPriceContract = oc
  .input(
    z.object({
      id: z.string().min(1),
      itemId: z.coerce.number().int().min(1),
      price: z.number().positive(),
    }),
  )
  .route({
    method: "PATCH",
    path: "/quote/{id}/items/{itemId}/price",
    summary: "Actualiza el precio de un ítem en una cotización",
    tags: ["Quote"],
  });

export const getItemsWithoutPriceContract = oc
  .input(z.object({ id: z.string().min(1) }))
  .route({
    method: "GET",
    path: "/quote/{id}/items/without-price",
    summary: "Obtiene ítems sin precio de una cotización",
    tags: ["Quote"],
  });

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
