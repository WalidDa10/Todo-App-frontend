import { useState, type FormEvent } from "react";
import { FloppyDisk, Notebook, Sparkle } from "@phosphor-icons/react";
import { useReflection, useUpsertReflection } from "../hooks/useReflections";
import { useStats } from "../hooks/useStats";
import { PageHeader } from "../components/PageHeader";
import { DatePicker } from "../components/DatePicker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Textarea } from "../components/ui/Textarea";
import { Field } from "../components/ui/Field";
import { Spinner } from "../components/ui/Spinner";
import { cx } from "../lib/cx";
import { formatLong, todayISO } from "../lib/utils";

const MOOD_LABELS = ["Terrible", "Rough", "Okay", "Good", "Great"];

export function ReflectionsPage() {
  const today = todayISO();
  const [date, setDate] = useState(today);
  const statsQuery = useStats();

  return (
    <div>
      <PageHeader
        title="Daily Reflection"
        description="Close the loop on each day — what went well, and what you'd improve."
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DatePicker date={date} onChange={setDate} max={today} />
        {statsQuery.data && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkle className="h-3.5 w-3.5" weight="fill" />
            {statsQuery.data.currentStreak}-day streak
          </span>
        )}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>{formatLong(date)}</CardTitle>
          </div>
          <Notebook className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <ReflectionForm key={date} date={date} />
        </CardContent>
      </Card>
    </div>
  );
}

function ReflectionForm({ date }: { date: string }) {
  const reflectionQuery = useReflection(date);
  const upsert = useUpsertReflection();

  // Edits override saved values; untouched fields fall back to the saved reflection.
  // Keying <ReflectionForm> by date resets this state when the day changes.
  const [edits, setEdits] = useState<{
    wins?: string;
    improvements?: string;
    mood?: number;
  }>({});

  const reflection = reflectionQuery.data;
  const hasReflection = Boolean(reflection);
  const touched = Object.keys(edits).length > 0;

  const wins = edits.wins ?? reflection?.wins ?? "";
  const improvements = edits.improvements ?? reflection?.improvements ?? "";
  const mood = edits.mood ?? reflection?.moodRating ?? 3;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    upsert.mutate(
      {
        date,
        input: {
          wins: wins.trim() || null,
          improvements: improvements.trim() || null,
          moodRating: mood,
        },
      },
      { onSuccess: () => setEdits({}) },
    );
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <CardDescription>
        {hasReflection ? "You've reflected on this day. Edit to update." : "No reflection yet for this day."}
      </CardDescription>

      {reflectionQuery.isLoading ? (
        <div className="flex justify-center py-12 text-primary">
          <Spinner className="h-6 w-6" />
        </div>
      ) : (
        <>
          <fieldset>
            <legend className="mb-2 block text-sm font-medium text-foreground">
              How did today feel?
            </legend>
            <div className="flex flex-wrap gap-2">
              {MOOD_LABELS.map((label, i) => {
                const rating = i + 1;
                const selected = mood === rating;
                return (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setEdits((e) => ({ ...e, mood: rating }))}
                    aria-pressed={selected}
                    className={cx(
                      "flex h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors cursor-pointer",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span aria-hidden="true">{rating}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <Field label="Wins — what went well?" htmlFor={`wins-${date}`} hint="Even small wins count.">
            <Textarea
              id={`wins-${date}`}
              value={wins}
              maxLength={2000}
              rows={3}
              onChange={(e) => setEdits((prev) => ({ ...prev, wins: e.target.value }))}
              placeholder="I finished the auth flow, went for a walk, and shipped it."
            />
          </Field>

          <Field label="Improvements — what could be better?" htmlFor={`improvements-${date}`}>
            <Textarea
              id={`improvements-${date}`}
              value={improvements}
              maxLength={2000}
              rows={3}
              onChange={(e) => setEdits((prev) => ({ ...prev, improvements: e.target.value }))}
              placeholder="Deep work got interrupted mid-morning — protect the first block."
            />
          </Field>

          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            {!touched && hasReflection && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <FloppyDisk className="h-3.5 w-3.5" /> Saved
              </span>
            )}
            <Button type="submit" loading={upsert.isPending} className={!touched && hasReflection ? "opacity-50" : ""}>
              {hasReflection ? "Update reflection" : "Save reflection"}
            </Button>
          </div>
        </>
      )}
    </form>
  );
}