import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useFocus(date: string) {
  return useQuery({
    queryKey: ["focus", date],
    queryFn: () => api.getFocus(date),
  });
}

export function useUpsertFocus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ date, input }: { date: string; input: Parameters<typeof api.upsertFocus>[1] }) =>
      api.upsertFocus(date, input),
    onSuccess: (_data, { date }) => {
      queryClient.invalidateQueries({ queryKey: ["focus", date] });
    },
  });
}