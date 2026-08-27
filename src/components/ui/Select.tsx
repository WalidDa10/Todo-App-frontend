import type { SelectHTMLAttributes } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { cx } from "../../lib/cx";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ className, invalid, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cx(
          "h-10 w-full appearance-none rounded-lg border bg-card pl-3 pr-9 text-sm text-card-foreground",
          "transition-colors duration-150",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring",
          invalid ? "border-destructive focus:ring-destructive" : "border-border",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <CaretDown
        weight="bold"
        className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}