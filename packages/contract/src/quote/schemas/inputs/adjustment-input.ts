import z from "zod/v4";
import { CalculationTypeSchema } from "../types/constants-type.ts";

export const AdjustmentInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1).max(255),
  type: z.string().min(1).max(255),
  calculationType: CalculationTypeSchema,
  value: z.number(),
  amount: z.number().nullable().optional(),
  order: z.number(),
  description: z.string().max(255).nullish(),
});

export type AdjustmentInput = z.infer<typeof AdjustmentInputSchema>;
