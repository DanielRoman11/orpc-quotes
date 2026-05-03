import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

export { default as Badge } from "./Badge.vue";

export const badgeVariants = cva("ui-badge", {
  variants: {
    variant: {
      default: "ui-badge--default",
      secondary: "ui-badge--secondary",
      destructive: "ui-badge--destructive",
      outline: "ui-badge--outline",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});
export type BadgeVariants = VariantProps<typeof badgeVariants>;
