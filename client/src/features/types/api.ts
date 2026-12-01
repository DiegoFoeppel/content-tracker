import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import type { TypeIconKey } from "./icons";

export type TypeInput = { name: string; icon: TypeIconKey; defaultUnit: string };
export type ContentType = TypeInput & { id: number; itemCount: number };

export const useTypes = () =>
  useQuery({
    queryKey: ["types"],
    queryFn: async () => (await api<{ types: ContentType[] }>("/types")).types,
  });

// Os cards mostram nome e ícone do tipo, por isso os itens também são recarregados
const invalidate = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["types"] }),
    queryClient.invalidateQueries({ queryKey: ["items"] }),
  ]);

export const useSaveType = (id?: number) =>
  useMutation({
    mutationFn: (body: TypeInput) =>
      id === undefined
        ? api<unknown>("/types", { method: "POST", body })
        : api<unknown>(`/types/${id}`, { method: "PATCH", body }),
    onSuccess: invalidate,
  });

export const useDeleteType = () =>
  useMutation({
    mutationFn: (id: number) => api<void>(`/types/${id}`, { method: "DELETE" }),
    onSettled: invalidate,
  });
