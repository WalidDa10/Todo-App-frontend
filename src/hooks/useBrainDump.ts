import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useBrainDump() {
  return useQuery({
    queryKey: ["brain-dump"],
    queryFn: api.getBrainDump,
  });
}

export function useCreateBrainDumpItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createBrainDumpItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brain-dump"] });
    },
  });
}

export function usePromoteBrainDumpItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.promoteBrainDumpItem,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["brain-dump"] });
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      await queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useDeleteBrainDumpItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteBrainDumpItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brain-dump"] });
    },
  });
}