import { forwardRef, type ButtonHTMLAttributes } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "aqua"
  | "inverse"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary-teal text-light-on-primary hover:bg-secondary-teal focus-visible:ring-2 focus-visible:ring-aqua-teal",
  secondary:
    "bg-deep-teal text-light-on-primary border border-aqua-teal hover:bg-dark-surface-container focus-visible:ring-2 focus-visible:ring-aqua-teal",
  outline:
    "bg-transparent border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:border-primary-teal dark:hover:border-aqua-teal focus-visible:ring-2 focus-visible:ring-primary-teal",
  ghost:
    "bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-soft-mint dark:hover:bg-dark-tertiary focus-visible:ring-2 focus-visible:ring-primary-teal",
  aqua:
    "bg-aqua-teal text-deep-teal hover:bg-light-aqua focus-visible:ring-2 focus-visible:ring-primary-teal",
  inverse:
    "bg-light-on-primary text-deep-teal hover:bg-soft-mint shadow-md focus-visible:ring-2 focus-visible:ring-aqua-teal",
  danger:
    "bg-light-error text-light-on-error dark:bg-dark-error dark:text-dark-on-error hover:opacity-90 focus-visible:ring-2 focus-visible:ring-light-error",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-label-md rounded",
  md: "px-5 py-2.5 text-label-lg rounded",
  lg: "px-7 py-3.5 text-label-lg rounded",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={`inline-flex items-center justify-center gap-2 font-label btn-press disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
