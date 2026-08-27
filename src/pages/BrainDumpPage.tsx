import { useState, type FormEvent } from "react";
import { Lightning, ListChecks, Plus, Trash } from "@phosphor-icons/react";
import {
  useBrainDump,
  useCreateBrainDumpItem,
  useDeleteBrainDumpItem,
  usePromoteBrainDumpItem,
} from "../hooks/useBrainDump";
import { PageHeader } from "../components/PageHeader";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState } from "../components/ui/EmptyState";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";

export function BrainDumpPage() {
  const [content, setContent] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const itemsQuery = useBrainDump();
  const createItem = useCreateBrainDumpItem();
  const promoteItem = usePromoteBrainDumpItem();
  const deleteItem = useDeleteBrainDumpItem();

  const items = itemsQuery.data ?? [];
  const pendingDelete = items.find((i) => i.id === deleteId) ?? null;

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    createItem.mutate(
      { content: content.trim() },
      { onSuccess: () => setContent("") },
    );
  };

  const activeItems = items.filter((i) => !i.promotedTaskId);
  const promotedCount = items.length - activeItems.length;

  return (
    <div>
      <PageHeader
        title="Brain Dump"
        description="Capture every idea now — sort it out later by promoting things into tasks."
      />

      <form onSubmit={add} className="mb-6 flex gap-2">
        <Input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Getting fuzzy? Let it out…"
          maxLength={1000}
          aria-label="Brain dump item"
        />
        <Button type="submit" disabled={!content.trim()} loading={createItem.isPending}>
          <Plus className="h-4 w-4" weight="bold" />
          Add
        </Button>
      </form>

      {itemsQuery.isLoading ? (
        <div className="flex justify-center py-16 text-primary">
          <Spinner className="h-6 w-6" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Lightning className="h-6 w-6" />}
          title="Nothing captured yet"
          description="Use this space to get thoughts out of your head. You can promote any item into a real task."
        />
      ) : (
        <div className="space-y-2">
          {activeItems.map((item) => (
            <div
              key={item.id}
              className="group flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3"
            >
              <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm text-card-foreground">
                {item.content}
              </p>
              <div className="flex shrink-0 gap-1 opacity-60 transition-opacity group-hover:opacity-100">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => promoteItem.mutate(item.id)}
                  loading={promoteItem.isPending && promoteItem.variables === item.id}
                  disabled={promoteItem.isPending}
                  title="Turn this into a task"
                >
                  <ListChecks className="h-4 w-4" />
                  <span>Promote</span>
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setDeleteId(item.id)}
                  aria-label={`Delete "${item.content.slice(0, 40)}"`}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          {promotedCount > 0 && (
            <Card>
              <CardContent className="px-4 py-3">
                <p className="text-xs font-medium text-muted-foreground">
                  {promotedCount} {promotedCount === 1 ? "item" : "items"} already promoted to tasks.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteItem.mutate(deleteId, { onSettled: () => setDeleteId(null) });
          }
        }}
        loading={deleteItem.isPending}
        title="Delete item"
        description={`Delete "${pendingDelete?.content.slice(0, 60) ?? ""}"? This cannot be undone.`}
      />
    </div>
  );
}