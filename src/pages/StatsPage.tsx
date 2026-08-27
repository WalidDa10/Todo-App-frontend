import { CalendarBlank, ChartBar, Fire, ListChecks, Timer } from "@phosphor-icons/react";
import { useStats } from "../hooks/useStats";
import { PageHeader } from "../components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { Heatmap } from "../components/Heatmap";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import type { ReactNode } from "react";

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">{label}</p>
          <p className="mt-0.5 text-2xl font-bold tracking-tight text-card-foreground">{value}</p>
          {sub && <p className="truncate text-xs text-muted-foreground">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export function StatsPage() {
  const { data, isLoading, isError, error } = useStats();

  return (
    <div>
      <PageHeader
        title="Stats"
        description="Activity, streaks, and progress — computed live from your data."
      />

      {isLoading ? (
        <div className="flex justify-center py-16 text-primary">
          <Spinner className="h-6 w-6" />
        </div>
      ) : isError ? (
        <ErrorBanner message={error instanceof Error ? error.message : "Could not load stats."} />
      ) : data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <StatCard
              icon={<ListChecks className="h-5 w-5" />}
              label="Open tasks"
              value={String(data.tasks.todo + data.tasks.inProgress)}
              sub={`${data.tasks.todo} todo · ${data.tasks.inProgress} in progress`}
            />
            <StatCard
              icon={<ListChecks className="h-5 w-5" />}
              label="Done"
              value={String(data.tasks.done)}
            />
            <StatCard
              icon={<Timer className="h-5 w-5" />}
              label="Focus today"
              value={`${data.focusMinutesToday} min`}
            />
            <StatCard
              icon={<Timer className="h-5 w-5" />}
              label="Focus this week"
              value={`${data.focusMinutesThisWeek} min`}
            />
            <StatCard
              icon={<Fire className="h-5 w-5" />}
              label="Current streak"
              value={`${data.currentStreak} ${data.currentStreak === 1 ? "day" : "days"}`}
              sub="Consecutive reflection days"
            />
            <StatCard
              icon={<Fire className="h-5 w-5" />}
              label="Longest streak"
              value={`${data.longestStreak} ${data.longestStreak === 1 ? "day" : "days"}`}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarBlank className="h-4 w-4 text-primary" />
                Reflection heatmap
              </CardTitle>
              <CardDescription>The last 30 days — a filled cell is a day you reflected.</CardDescription>
            </CardHeader>
            <CardContent>
              <Heatmap data={data.heatmap} />
            </CardContent>
          </Card>
        </div>
      ) : null}

      <p className="mt-8 text-center text-xs text-muted-foreground">
        <ChartBar className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />
        All stats are computed from your data at read time.
      </p>
    </div>
  );
}