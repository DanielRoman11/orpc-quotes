import z from "zod/v4";

import { DateInputSchema } from "../inputs/date-input.ts";
import { AttachmentTypeSchema } from "../types/constants-type.ts";
import { QuoteSchema } from "./quote.ts";

export const AttachmentMetadataSchema = z.object({
  fileId: z.string().min(1).nullable(),
  url: z.string().min(1).nullable(),
  name: z.string().min(1).nullish(),
  mimeType: z.string().min(1).nullish(),
  size: z.number().int().nonnegative().nullable(),
  createdAt: DateInputSchema,
  updatedAt: DateInputSchema,
});
export type AttachmentMetadata = z.infer<typeof AttachmentMetadataSchema>;

export const AttachmentSchema = z.object({
  id: z.string().uuid(),
  type: AttachmentTypeSchema,
  category: z.string().min(1),
  name: z.string().min(1),
  link: z.string().min(1),
  metadata: AttachmentMetadataSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  quote: z.object({ id: z.string() }).nullable(),
});
export type AttachmentDTO = z.infer<typeof AttachmentSchema>;
