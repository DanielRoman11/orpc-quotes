import z from "zod/v4";

export const DateInputSchema = z
  .union([z.iso.date(), z.iso.datetime(), z.date()])
  .nullable();
