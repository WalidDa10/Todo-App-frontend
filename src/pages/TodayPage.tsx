import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarCheck,
  Fire,
  Flag,
  ListChecks,
  Notebook,
  Plus,
  Timer,
} from "@phosphor-icons/react";
import { useAuth } from "../hooks/useAuth";
import { useFocus, useUpsertFocus } from "../hooks/useFocus";
import { useReflection } from "../hooks/useReflections";
import { useStats } from "../hooks/useStats";
import { useCreateTask, useTasks, useUpdateTask } from "../hooks/useTasks";
import { formatLong, relativeDayLabel, todayISO } from "../lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { StatusBadge } from "../components/ui/Badge";
import { cx } from "../lib/cx";

const slotLabels = ["Primary 1", "Primary 2", "Primary 3"] as const;
const slotDisplay = ["P1", "P2", "P3"] as const;

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function TodayPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = todayISO();

  const tasksQuery = useTasks();
  const focusQuery = useFocus(today);
  const reflectionQuery = useReflection(today);
  const statsQuery = useStats();
  const upsertFocus = useUpsertFocus();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const [newTaskTitle, setNewTaskTitle] = useState("");

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);
  const openTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== "done")
        .sort((a, b) => a.position - b.position),
    [tasks],
  );
  const dueToday = useMemo(
    () => tasks.filter((t) => t.dueDate === today && t.status !== "done"),
    [tasks, today],
  );

  const focus = focusQuery.data;
  const slotIds: [string | null, string | null, string | null] = [
    focus?.p1Id ?? null,
    focus?.p2Id ?? null,
    focus?.p3Id ?? null,
  ];

  const stats = statsQuery.data;

  const setSlot = (index: number, value: string) => {
    const next = [...slotIds] as [string | null, string | null, string | null];
    next[index] = value || null;
    upsertFocus.mutate({ date: today, input: { p1Id: next[0], p2Id: next[1], p3Id: next[2] } });
  };

  const quickAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    createTask.mutate(
      { title: newTaskTitle.trim(), dueDate: today },
      { onSuccess: () => setNewTaskTitle("") },
    );
  };

  const focusedSlotCount = slotIds.filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {greeting()}
          {user?.displayName ? `, ${user.displayName}` : ""}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{formatLong(today)}</p>
      </div>

      {/* Quick stat row */}
      {stats && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatChip
            icon={<ListChecks className="h-4 w-4" />}
            label="Tasks remaining"
            value={String(stats.tasks.todo + stats.tasks.inProgress)}
            navigateTo="/tasks"
          />
          <StatChip
            icon={<Timer className="h-4 w-4" />}
            label="Focus today"
            value={`${stats.focusMinutesToday} min`}
            navigateTo="/time-blocks"
          />
          <StatChip
            icon={<Fire className="h-4 w-4" />}
            label="Day streak"
            value={`${stats.currentStreak} ${stats.currentStreak === 1 ? "day" : "days"}`}
            navigateTo="/stats"
          />
        </div>
      )}

      {/* Daily focus card */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Today's focus</CardTitle>
            <CardDescription>
              Your three priorities for today{focusedSlotCount > 0 ? ` — ${focusedSlotCount} set` : ""}.
            </CardDescription>
          </div>
          <Flag className="h-5 w-5 text-primary" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          {focusQuery.isLoading ? (
            <div className="flex justify-center py-6 text-primary">
              <Spinner className="h-5 w-5" />
            </div>
          ) : (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <span
                    className={cx(
                      "flex h-7 w-10 shrink-0 items-center justify-center rounded-md text-xs font-bold",
                      slotIds[i] ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {slotDisplay[i]}
                  </span>
                  <Select
                    value={slotIds[i] ?? ""}
                    onChange={(e) => setSlot(i, e.target.value)}
                    aria-label={`${slotLabels[i]} task`}
                    disabled={openTasks.length === 0}
                  >
                    <option value="">Pick a task…</option>
                    {openTasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </Select>
                </div>
              ))}
              {openTasks.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No open tasks to choose from —{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/tasks")}
                    className="font-medium text-primary underline cursor-pointer"
                  >
                    add a task
                  </button>
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Due today */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Due today</CardTitle>
              <CardDescription>
                {dueToday.length === 0 ? "Nothing due" : `${dueToday.length} ${dueToday.length === 1 ? "task" : "tasks"} due`}
              </CardDescription>
            </div>
            <CalendarCheck className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-1.5">
            {dueToday.length === 0 ? (
              <EmptyState
                icon={<CalendarCheck className="h-6 w-6" />}
                title="All clear for today"
                description="Tasks you mark as due today will show up here."
                action={
                  <Button size="sm" variant="outline" onClick={() => navigate("/tasks")}>
                    Manage tasks
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-1.5">
                {dueToday.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center gap-3 rounded-lg border border-border px-3 py-2"
                  >
                    <input
                      type="checkbox"
                      checked={false}
                      onChange={() => updateTask.mutate({ id: t.id, input: { status: "done" } })}
                      aria-label={`Mark "${t.title}" as done`}
                      className="h-4 w-4 shrink-0 cursor-pointer accent-[--color-primary]"
                    />
                    <span className="min-w-0 flex-1 truncate text-sm text-card-foreground">
                      {t.title}
                    </span>
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Quick add + reflection */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick add</CardTitle>
              <CardDescription>Adds a task due today.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={quickAdd} className="flex gap-2">
                <Input
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Capture a task…"
                  maxLength={200}
                  aria-label="New task title due today"
                />
                <Button type="submit" size="icon" aria-label="Add task" disabled={!newTaskTitle.trim()} loading={createTask.isPending}>
                  <Plus className="h-4 w-4" weight="bold" />
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className={reflectionQuery.data ? "" : "border-accent/40"}>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Daily reflection</CardTitle>
              <Notebook className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              {reflectionQuery.isLoading ? (
                <div className="flex justify-center py-4 text-primary">
                  <Spinner className="h-5 w-5" />
                </div>
              ) : reflectionQuery.data ? (
                <p className="text-sm text-muted-foreground">
                  Reflected ✓ — mood{" "}
                  <span className="font-semibold text-foreground">
                    {reflectionQuery.data.moodRating}/5
                  </span>{" "}
                  ({relativeDayLabel(reflectionQuery.data.date)}).
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-muted-foreground">
                    How did today go? A short reflection keeps your streak alive.
                  </p>
                  <Button variant="accent" onClick={() => navigate("/reflections")}>
                    Add today's reflection
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
  );
}

interface StatChipProps {
  icon: ReactNode;
  label: string;
  value: string;
  navigateTo: string;
}

function StatChip({ icon, label, value, navigateTo }: StatChipProps) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate(navigateTo)}
      className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:bg-muted/60 cursor-pointer"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xl font-bold tracking-tight text-card-foreground">{value}</span>
        <span className="block truncate text-xs text-muted-foreground">{label}</span>
      </span>
    </button>
  );
}