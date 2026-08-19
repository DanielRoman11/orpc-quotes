import z from "zod/v4";
import { route } from "../../_lib/define.js";
import { QuoteInputs } from "../inputs.js";

const QuoteItemSummaryEntity = z.object({
  id: z.number(),
  quantity: z.number(),
  price: z.string().nullish(),
  category: z.string(),
  annotations: z.string().nullish(),
});

const UpdateItemPriceOutput = z.object({
  message: z.string(),
  item: QuoteItemSummaryEntity,
  totalPrice: z.number(),
});

const GetItemsWithoutPriceOutput = z.object({
  quoteId: z.string(),
  data: z.array(QuoteItemSummaryEntity),
  count: z.number(),
  totalItems: z.number(),
});

export const itemRoutes = {
  updateItemPrice: route({
    method: "PATCH",
    path: "/quote/{id}/items/{itemId}/price",
    input: QuoteInputs.updateItemPriceInput,
    output: UpdateItemPriceOutput,
    tags: ["Quote"],
  }),
  getItemsWithoutPrice: route({
    method: "GET",
    path: "/quote/{id}/items/without-price",
    input: QuoteInputs.getItemsWithoutPriceInput,
    output: GetItemsWithoutPriceOutput,
    tags: ["Quote"],
  }),
} as const;
