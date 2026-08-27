import type { InputHTMLAttributes } from "react";
import { cx } from "../../lib/cx";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ className, invalid, ...props }: InputProps) {
  return (
    <input
      className={cx(
        "h-10 w-full rounded-lg border bg-card px-3 text-sm text-card-foreground",
        "placeholder:text-muted-foreground/70",
        "transition-colors duration-150",
        "focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring",
        invalid ? "border-destructive focus:ring-destructive" : "border-border",
        className,
      )}
      {...props}
    />
  );
}