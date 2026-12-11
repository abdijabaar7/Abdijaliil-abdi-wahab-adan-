import type { HTMLAttributes } from "react";

export type CardTone = "elevated" | "soft" | "deep";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
}

const TONE_CLASSES: Record<CardTone, string> = {
  elevated:
    "bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-ambient",
  soft:
    "bg-soft-mint dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant",
  deep:
    "bg-dark-surface-container text-soft-mint border border-dark-outline",
};

export function Card({ tone = "elevated", className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-md ${TONE_CLASSES[tone]} ${className}`}
      {...props}
    />
  );
}
