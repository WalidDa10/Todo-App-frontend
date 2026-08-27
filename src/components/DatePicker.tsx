import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { addDays, todayISO } from "../lib/utils";
import { Button } from "./ui/Button";
import { cx } from "../lib/cx";

interface DatePickerProps {
  date: string;
  onChange: (date: string) => void;
  max?: string;
  min?: string;
}

export function DatePicker({ date, onChange, max, min }: DatePickerProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Previous day"
        onClick={() => onChange(addDays(date, -1))}
      >
        <CaretLeft className="h-4 w-4" />
      </Button>
      <input
        type="date"
        value={date}
        min={min}
        max={max}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value);
        }}
        className={cx(
          "h-10 rounded-lg border border-border bg-card px-3 text-sm text-card-foreground",
          "transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-ring",
        )}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Next day"
        onClick={() => onChange(addDays(date, 1))}
      >
        <CaretRight className="h-4 w-4" />
      </Button>
      {date !== todayISO() && (
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange(todayISO())}>
          Today
        </Button>
      )}
    </div>
  );
}