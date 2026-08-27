import { cx } from "../lib/cx";
import { addDays, formatShort, relativeDayLabel, todayISO, toISODate } from "../lib/utils";

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function Heatmap({ data }: { data: Record<string, boolean> }) {
  const today = todayISO();
  const days: string[] = [];
  for (let i = 29; i >= 0; i--) {
    days.push(addDays(today, -i));
  }

  const buildWeeks = () => {
    const weeks: string[][] = [];
    let current: string[] = [];
    let cursor = addDays(days[0], -new Date(`${days[0]}T00:00:00`).getDay());
    for (let w = 0; w < 6; w++) {
      current = [];
      for (let d = 0; d < 7; d++) {
        const iso = toISODate(new Date(`${cursor}T00:00:00`));
        current.push(iso >= days[0] && iso <= days[29] ? iso : "");
        cursor = addDays(cursor, 1);
      }
      weeks.push(current);
    }
    return weeks;
  };

  const weeks = buildWeeks();
  const activeCount = days.filter((d) => data[d]).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>
          Reflected on <span className="font-semibold text-foreground">{activeCount}</span> of the
          last {days.length} days.
        </p>
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Less</span>
          <span
            className="h-3 w-3 rounded-[4px] bg-muted"
            aria-hidden="true"
          />
          <span
            className="h-3 w-3 rounded-[4px] bg-primary"
            aria-hidden="true"
          />
          <span className="text-muted-foreground">More</span>
        </div>
      </div>

      <div className="mt-4 flex gap-1.5">
        <div className="flex flex-col gap-1 text-[10px] leading-3 text-muted-foreground" aria-hidden="true">
          {WEEKDAY_LABELS.map((l) => (
            <span key={l} className="flex h-3.5 items-center">
              {l}
            </span>
          ))}
        </div>

        <div className="grid grid-flow-col grid-rows-7 gap-1.5">
          {weeks.map((week, wi) => (
            <div key={wi} className="contents">
              {week.map((iso, di) => {
                const key = `${wi}-${di}`;
                if (!iso) {
                  return <span key={key} className="h-3.5 w-3.5" />;
                }
                const active = Boolean(data[iso]);
                const isToday = iso === today;
                return (
                  <span
                    key={key}
                    role="img"
                    aria-label={`${formatShort(iso)} (${relativeDayLabel(iso)}): ${
                      active ? "reflected" : "no reflection"
                    }${isToday ? ", today" : ""}`}
                    title={`${formatShort(iso)} — ${active ? "Reflected" : "No reflection"}${
                      isToday ? " (today)" : ""
                    }`}
                    className={cx(
                      "h-3.5 w-3.5 rounded-[4px]",
                      active ? "bg-primary" : "bg-muted",
                      isToday && "ring-2 ring-ring ring-offset-1 ring-offset-background",
                    )}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}