import z from "zod";

export const GetUserImageInputSchema = z.object({
  name: z.string(),
});

export type GetUserImageInput = z.infer<typeof GetUserImageInputSchema>;
