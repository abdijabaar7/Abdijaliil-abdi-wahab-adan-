import type { HTMLAttributes } from "react";

export type BadgeVariant =
  | "mint"
  | "teal"
  | "aqua"
  | "warning"
  | "success"
  | "error";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  mint: "bg-soft-mint dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary",
  teal: "bg-primary-teal text-light-on-primary",
  aqua: "bg-deep-teal border border-aqua-teal text-aqua-teal",
  warning: "bg-warning text-on-warning",
  success: "bg-success text-on-success",
  error: "bg-light-error text-light-on-error dark:bg-dark-error dark:text-dark-on-error",
};

export function Badge({ variant = "mint", className = "", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-sm font-label ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
