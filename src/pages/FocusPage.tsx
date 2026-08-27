import { useMemo, useState } from "react";
import { Crosshair, FloppyDisk } from "@phosphor-icons/react";
import { useTasks } from "../hooks/useTasks";
import { useFocus, useUpsertFocus } from "../hooks/useFocus";
import { PageHeader } from "../components/PageHeader";
import { DatePicker } from "../components/DatePicker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card";
import { Select } from "../components/ui/Select";
import { Spinner } from "../components/ui/Spinner";
import { cx } from "../lib/cx";
import { formatShort, todayISO } from "../lib/utils";
import type { DailyFocus } from "../types";

const slots = [
  { key: "p1Id", label: "Primary 1", short: "P1" },
  { key: "p2Id", label: "Primary 2", short: "P2" },
  { key: "p3Id", label: "Primary 3", short: "P3" },
] as const;

export function FocusPage() {
  const [date, setDate] = useState(todayISO());

  const tasksQuery = useTasks();
  const focusQuery = useFocus(date);
  const upsertFocus = useUpsertFocus();

  const openTasks = useMemo(
    () =>
      (tasksQuery.data ?? [])
        .filter((t) => t.status !== "done")
        .sort((a, b) => a.position - b.position),
    [tasksQuery.data],
  );

  const focus = focusQuery.data;

  const setSlot = (key: (typeof slots)[number]["key"], value: string) => {
    const input: Record<string, string | null> = {
      p1Id: focus?.p1Id ?? null,
      p2Id: focus?.p2Id ?? null,
      p3Id: focus?.p3Id ?? null,
    };
    input[key] = value || null;
    upsertFocus.mutate({ date, input: { ...input } });
  };

  const isSaving = upsertFocus.isPending;

  return (
    <div>
      <PageHeader title="Daily Focus" description="Pick your three priorities for the day." />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DatePicker date={date} onChange={setDate} />
        <span
          className={cx(
            "inline-flex items-center gap-1.5 text-xs font-medium",
            isSaving ? "text-muted-foreground" : "text-emerald-600 dark:text-emerald-400",
          )}
        >
          {isSaving ? (
            <>
              <Spinner className="h-3.5 w-3.5" /> Saving…
            </>
          ) : (
            <>
              <FloppyDisk className="h-3.5 w-3.5" /> Saved automatically
            </>
          )}
        </span>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Focus for {formatShort(date)}</CardTitle>
            <CardDescription>
              {date === todayISO() ? "Today's priorities." : "Priorities for the selected day."}
            </CardDescription>
          </div>
          <Crosshair className="h-5 w-5 text-primary" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          {focusQuery.isLoading ? (
            <div className="flex justify-center py-12 text-primary">
              <Spinner className="h-6 w-6" />
            </div>
          ) : (
            <div className="space-y-3">
              {slots.map(({ key, label, short }) => {
                const selectedId = focus?.[key] ?? null;
                const selectedTask = openTasks.find((t) => t.id === selectedId);
                return (
                  <div key={key} className="flex items-center gap-3">
                    <span
                      className={cx(
                        "flex h-9 w-12 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                        selectedId ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {short}
                    </span>
                    <Select
                      value={selectedId ?? ""}
                      onChange={(e) => setSlot(key, e.target.value)}
                      aria-label={label}
                      disabled={openTasks.length === 0}
                    >
                      <option value="">Select a task…</option>
                      {openTasks.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </Select>
                    {selectedTask?.notes && (
                      <span className="hidden truncate text-xs text-muted-foreground sm:block sm:max-w-[16rem]">
                        {selectedTask.notes}
                      </span>
                    )}
                  </div>
                );
              })}

              <div className="pt-2">
                {openTasks.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
                    You need at least one open task to set a focus.{" "}
                    <a href="/tasks" className="font-medium text-primary underline">
                      Create tasks first
                    </a>
                    .
                  </p>
                ) : focus && !focus.p1Id && !focus.p2Id && !focus.p3Id ? (
                  <p className="text-sm text-muted-foreground">No priorities set yet for this day.</p>
                ) : null}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {focus && (focus.p1Id || focus.p2Id || focus.p3Id) ? (
        <FocusSummary focus={focus} titleOf={(id) => tasksQuery.data?.find((t) => t.id === id)?.title ?? "…"} />
      ) : null}
    </div>
  );
}

function FocusSummary({
  focus,
  titleOf,
}: {
  focus: DailyFocus;
  titleOf: (id: string | null) => string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Priority summary</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {slots.map(({ key, short }) => {
            const id = focus[key];
            if (!id) return null;
            return (
              <li key={key} className="flex items-center gap-3 text-sm">
                <span className="flex h-6 w-9 items-center justify-center rounded-md bg-primary/15 text-xs font-bold text-primary">
                  {short}
                </span>
                <span className="min-w-0 truncate text-card-foreground">{titleOf(id)}</span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}