import z from "zod/v4";
import { AttachmentMetadataSchema } from "../entities/attachment.ts";

const AttachmentInputBaseSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
});

export const ManualLinkAttachmentInputSchema = AttachmentInputBaseSchema.extend(
  {
    link: z.string().min(1),
    metadata: AttachmentMetadataSchema,
  },
);

export type ManualLinkAttachmentInput = z.infer<
  typeof ManualLinkAttachmentInputSchema
>;
