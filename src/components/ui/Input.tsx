import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

const baseInputClasses =
  "w-full px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface text-body-md placeholder:text-light-on-surface-variant/60 dark:placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary-teal dark:focus:ring-aqua-teal transition-colors duration-150";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", error, ...props }, ref) => (
    <input
      ref={ref}
      className={`${baseInputClasses} ${error ? "border-light-error dark:border-dark-error" : ""} ${className}`}
      aria-invalid={error ? "true" : undefined}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = "", error, ...props }, ref) => (
    <select
      ref={ref}
      className={`${baseInputClasses} ${error ? "border-light-error dark:border-dark-error" : ""} ${className}`}
      aria-invalid={error ? "true" : undefined}
      {...props}
    />
  ),
);
Select.displayName = "Select";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", error, ...props }, ref) => (
    <textarea
      ref={ref}
      className={`${baseInputClasses} ${error ? "border-light-error dark:border-dark-error" : ""} ${className}`}
      aria-invalid={error ? "true" : undefined}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
