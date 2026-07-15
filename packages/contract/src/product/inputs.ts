import { z } from "zod";

export const ProductInputs = {
  suggestionsInput: z.object({
    description: z.string(),
  }),
  findInput: z.object({
    id: z.number(),
  }),
  listInput: z.object({
    search: z.string().optional(),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
  }),
  createInput: z.object({
    description: z.string(),
    unit: z.string(),
  }),
  updateInput: z.object({
    id: z.number(),
    description: z.string(),
    unit: z.string(),
  }),
  deleteInput: z.object({
    id: z.number(),
  }),
} as const;

export type ProductInputs = {
  [K in keyof typeof ProductInputs]: z.infer<(typeof ProductInputs)[K]>;
};
