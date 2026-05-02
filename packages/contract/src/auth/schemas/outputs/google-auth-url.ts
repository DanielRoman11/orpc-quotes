import z from "zod";

export const GoogleAuthUrlSchema = z.object({
  authorizationUrl: z.string().url(),
  state: z.string().nullish(),
});
