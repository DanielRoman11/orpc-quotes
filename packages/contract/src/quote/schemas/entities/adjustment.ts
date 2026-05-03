import z from "zod/v4";
import { CalculationTypeSchema } from "../types/constants-type.ts";

export const AdjustmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  calculationType: CalculationTypeSchema,
  value: z.union([z.number(), z.string().transform(Number)]),
  amount: z.union([z.number(), z.string().transform(Number)]).nullish(),
  order: z.coerce.number(),
  description: z.string().nullish(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Adjustment = z.infer<typeof AdjustmentSchema>;
