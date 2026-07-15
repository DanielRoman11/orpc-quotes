import { route } from "../../_lib/define.js";
import { QuoteInputs } from "../inputs.js";
import { AttachmentEntity } from "../entities.js";

export const attachmentRoutes = {
  uploadAttachment: route({
    method: "POST",
    path: "/quote/{id}/attachments/upload",
    input: QuoteInputs.uploadAttachmentInput,
    output: AttachmentEntity,
    tags: ["Quote"],
  }),
  manualLinkAttachment: route({
    method: "POST",
    path: "/quote/{id}/attachments/link",
    input: QuoteInputs.manualLinkAttachmentInput,
    output: AttachmentEntity,
    tags: ["Quote"],
  }),
} as const;
