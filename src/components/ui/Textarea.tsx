import type { TextareaHTMLAttributes } from "react";
import { cx } from "../../lib/cx";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ className, invalid, ...props }: TextareaProps) {
  return (
    <textarea
      className={cx(
        "w-full rounded-lg border bg-card px-3 py-2 text-sm text-card-foreground",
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