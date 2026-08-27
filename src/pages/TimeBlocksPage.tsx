import { useMemo, useState, type FormEvent } from "react";
import { Plus, Timer } from "@phosphor-icons/react";
import { useTimeBlocks, useCreateTimeBlock } from "../hooks/useTimeBlocks";
import { useTasks } from "../hooks/useTasks";
import { PageHeader } from "../components/PageHeader";
import { DatePicker } from "../components/DatePicker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Field } from "../components/ui/Field";
import { Select } from "../components/ui/Select";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { ApiError } from "../lib/api";
import { cx } from "../lib/cx";
import {
  formatDuration,
  formatTime,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
  todayISO,
} from "../lib/utils";

function roundToQuarter(d: Date): Date {
  const ms = 900_000;
  return new Date(Math.floor(d.getTime() / ms) * ms);
}

export function TimeBlocksPage() {
  const today = todayISO();
  const [date, setDate] = useState(today);
  const [taskId, setTaskId] = useState("");
  const [startedAt, setStartedAt] = useState(() => toDateTimeLocalValue(roundToQuarter(new Date())));
  const [durationMin, setDurationMin] = useState("25");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const tasksQuery = useTasks();
  const blocksQuery = useTimeBlocks(date);
  const createBlock = useCreateTimeBlock();

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);
  const blocks = useMemo(() => blocksQuery.data ?? [], [blocksQuery.data]);

  const totalSeconds = useMemo(
    () => blocks.reduce((sum, b) => sum + b.durationSeconds, 0),
    [blocks],
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const start = fromDateTimeLocalValue(startedAt);
    const minutes = Number(durationMin);

    if (!start) {
      setFormError("Please provide a valid start time.");
      return;
    }
    if (!Number.isFinite(minutes) || minutes <= 0) {
      setFormError("Duration must be a positive number.");
      return;
    }

    const endedAt = new Date(start.getTime() + minutes * 60_000);

    createBlock.mutate(
      {
        taskId: taskId || null,
        startedAt: start.toISOString(),
        endedAt: endedAt.toISOString(),
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          setTaskId("");
          setNote("");
        },
        onError: (err) => {
          setFormError(err instanceof ApiError ? err.message : "Could not log this session.");
        },
      },
    );
  };

  return (
    <div>
      <PageHeader title="Time Blocks" description="Track focused sessions throughout your day." />

      <div className="mb-6">
        <DatePicker date={date} onChange={setDate} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Log a session</CardTitle>
            <CardDescription>Start time and duration — the end time is computed for you.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              {formError && <ErrorBanner message={formError} onDismiss={() => setFormError(null)} />}

              <Field label="Task (optional)" htmlFor="tb-task" hint="Leave blank for unassigned focus time.">
                <Select id="tb-task" value={taskId} onChange={(e) => setTaskId(e.target.value)}>
                  <option value="">No task</option>
                  {tasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.status === "done" ? "✓ " : ""}
                      {t.title}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label="Start time" htmlFor="tb-start">
                <Input
                  id="tb-start"
                  type="datetime-local"
                  required
                  value={startedAt}
                  onChange={(e) => setStartedAt(e.target.value)}
                />
              </Field>

              <Field label="Duration (minutes)" htmlFor="tb-duration">
                <Input
                  id="tb-duration"
                  type="number"
                  min={1}
                  max={1440}
                  required
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                />
              </Field>

              <Field label="Note (optional)" htmlFor="tb-note">
                <Input
                  id="tb-note"
                  maxLength={500}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Deep work on the API"
                />
              </Field>

              <Button type="submit" className="w-full" loading={createBlock.isPending}>
                <Plus className="h-4 w-4" weight="bold" />
                Log session
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Sessions</CardTitle>
              <CardDescription>
                {blocks.length === 0 ? "No sessions logged" : `${blocks.length} ${blocks.length === 1 ? "session" : "sessions"}`}
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
              <Timer className="h-3.5 w-3.5" />
              {formatDuration(totalSeconds)}
            </span>
          </CardHeader>
          <CardContent>
            {blocksQuery.isLoading ? (
              <div className="flex justify-center py-12 text-primary">
                <Spinner className="h-6 w-6" />
              </div>
            ) : blocks.length === 0 ? (
              <EmptyState
                icon={<Timer className="h-6 w-6" />}
                title="No sessions for this day"
                description="Log a focus session and it will show up here."
              />
            ) : (
              <ul className="space-y-2">
                {blocks.map((b) => {
                  const task = tasks.find((t) => t.id === b.taskId);
                  return (
                    <li
                      key={b.id}
                      className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5"
                    >
                      <span
                        className={cx(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                          task ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground",
                        )}
                        aria-hidden="true"
                      >
                        <Timer className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-card-foreground">
                          {task?.title ?? b.note ?? "Unassigned focus"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatTime(b.startedAt)} – {formatTime(b.endedAt)}
                          {b.note && task ? ` · ${b.note}` : ""}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-card-foreground">
                        {formatDuration(b.durationSeconds)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}