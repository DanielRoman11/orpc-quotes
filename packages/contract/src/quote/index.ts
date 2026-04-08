import { z } from "zod";
import { oc } from "@orpc/contract";
import { ProductSchema } from "../product/index.ts";
import { ClientSchema } from "../client/index.ts";
import { AbstractOrderSchema } from "../order/index.ts";

export const CurrencySchema = z.enum(["COP", "USD", "EUR"]);
export const QuoteStatusSchema = z.enum(["En Progreso", "Aprobada"]);
const DateInputSchema = z.string().date().or(z.string().datetime());
export const ApprovedBySchema = z.enum([
  "JOSE GUILLERMO MORA PINILLA",
  "CLAUDIA MILENA ROMÁN HENAO",
]);

export const PrioritySchema = z.enum(["Alta", "Normal", "Baja"]);

export const ProductInputSchema = z.object({
  id: z.number().positive().optional(),
  description: z.string().min(5),
  unit: z.string().min(1).max(20),
});

export const QuoteItemInputSchema = z.object({
  quantity: z.number().positive(),
  category: z.string().min(2).max(255).optional(),
  annotations: z.string().optional(),
  price: z.number().positive().optional(),
  product: ProductInputSchema,
});

export const CreateQuoteInputSchema = z.object({
  expireDate: DateInputSchema.optional(),
  author: z.string().min(3).max(30),
  annotations: z.string().min(3).max(250).optional(),
  currency: CurrencySchema,
  status: QuoteStatusSchema.optional(),
  approvedBy: ApprovedBySchema.optional(),
  items: z.array(QuoteItemInputSchema).min(1),
  client: ClientSchema.omit({ id: true }).extend({
    id: z.number().positive().optional(),
  }),
  createdAt: DateInputSchema.optional(),
});

export const UpdateQuoteInputSchema = CreateQuoteInputSchema.partial().extend({
  id: z.string().min(1),
});

export const FindAllQuotesInputSchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  distribute: z.coerce.boolean().optional().default(false),
});

export const AbstractQuoteItemSchema = z.object({
  id: z.number(),
  quantity: z.number(),
  price: z.string().nullish(),
  category: z.string(),
  annotations: z.string().nullish(),
});

export const QuoteItemSchema = AbstractQuoteItemSchema.extend({
  product: ProductSchema,
});
export type QuoteItem = z.infer<typeof QuoteItemSchema>;

export const AbstractQuoteSchema = z.object({
  id: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  expireDate: z.coerce.date(),
  deliveryDate: z.coerce.date().nullish(),
  author: z.string(),
  annotations: z.string().nullish(),
  totalPrice: z.number(),
  priority: PrioritySchema,
  currency: CurrencySchema,
  status: QuoteStatusSchema,
  approvedBy: ApprovedBySchema.nullish(),
});

export const QuoteSchema = AbstractQuoteSchema.extend({
  client: ClientSchema.nullish(),
  items: z.array(QuoteItemSchema),
  order: z.lazy(() => AbstractOrderSchema.nullish()),
});
export type Quote = z.infer<typeof QuoteSchema>;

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

export const findQuoteContract = oc
  .input(z.object({ id: z.string().min(1) }))
  .route({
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

export const quoteContractRouter = {
  create: createQuoteContract,
  list: listQuoteContract,
  find: findQuoteContract,
  update: updateQuoteContract,
  remove: removeQuoteContract,
  updateItemPrice: updateItemPriceContract,
  getItemsWithoutPrice: getItemsWithoutPriceContract,
};
