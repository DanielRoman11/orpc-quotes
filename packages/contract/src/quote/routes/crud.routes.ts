import z from "zod/v4";
import { route } from "../../_lib/define.js";
import { QuoteInputs } from "../inputs.js";
import { QuoteEntity } from "../entities.js";

const FindAllQuotesOutput = z
  .object({
    data: z.array(QuoteEntity),
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
    hasNext: z.boolean(),
    hasPrev: z.boolean(),
  })
  .strict();

const RemoveQuoteOutput = z.object({
  raw: z.unknown(),
  affected: z.number().nullable().optional(),
});

export const crudRoutes = {
  list: route({
    method: "GET",
    path: "/quote",
    input: QuoteInputs.findAllQuotesInput,
    output: FindAllQuotesOutput,
    tags: ["Quote"],
  }),
  find: route({
    method: "GET",
    path: "/quote/{id}",
    input: QuoteInputs.findQuoteInput,
    output: QuoteEntity,
    tags: ["Quote"],
  }),
  create: route({
    method: "POST",
    path: "/quote",
    input: QuoteInputs.createQuoteInput,
    output: QuoteEntity,
    tags: ["Quote"],
  }),
  update: route({
    method: "PATCH",
    path: "/quote/{id}",
    input: QuoteInputs.updateQuoteInput,
    output: QuoteEntity,
    tags: ["Quote"],
  }),
  remove: route({
    method: "DELETE",
    path: "/quote/{id}",
    input: QuoteInputs.removeQuoteInput,
    output: RemoveQuoteOutput,
    tags: ["Quote"],
  }),
} as const;
