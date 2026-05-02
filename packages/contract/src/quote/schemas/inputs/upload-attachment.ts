import z from "zod/v4";
import { AttachmentMetadataSchema } from "../entities/attachment.ts";

const AttachmentInputBaseSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
});

export const UploadAttachmentInputSchema = AttachmentInputBaseSchema.extend({
  file: z.file(),
  metadata: AttachmentMetadataSchema,
});

export type UploadAttachmentInput = z.infer<typeof UploadAttachmentInputSchema>;
