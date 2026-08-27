import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useTimeBlocks(date?: string) {
  return useQuery({
    queryKey: ["time-blocks", date ?? "all"],
    queryFn: () => api.getTimeBlocks(date),
  });
}

export function useCreateTimeBlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createTimeBlock,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["time-blocks"] });
      await queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}