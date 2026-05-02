import { z } from "zod";

export const PersonTypeSchema = z.enum(["individual", "company"]);

export type PersonType = z.infer<typeof PersonTypeSchema>;
