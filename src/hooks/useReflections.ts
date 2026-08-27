import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useReflection(date: string) {
  return useQuery({
    queryKey: ["reflections", date],
    queryFn: () => api.getReflection(date),
  });
}

export function useUpsertReflection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ date, input }: { date: string; input: Parameters<typeof api.upsertReflection>[1] }) =>
      api.upsertReflection(date, input),
    onSuccess: async (_data, { date }) => {
      await queryClient.invalidateQueries({ queryKey: ["reflections", date] });
      await queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}