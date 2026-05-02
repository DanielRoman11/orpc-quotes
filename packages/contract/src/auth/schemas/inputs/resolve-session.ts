import z from "zod";

export const ResolveSessionInputSchema = z.object({
  accessToken: z.string().min(1),
});

export type ResolveSessionInput = z.infer<typeof ResolveSessionInputSchema>;
