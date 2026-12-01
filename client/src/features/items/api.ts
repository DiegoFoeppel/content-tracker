import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import type { Item, ItemCardData, ItemPayload, Stats } from "./model";

export type ItemFilters = { type: string; status: string; category: string; q: string };

export const useItems = (filters: ItemFilters) =>
  useQuery({
    queryKey: ["items", "list", filters],
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams(
        Object.entries(filters).filter(([, value]) => value !== ""),
      );
      return (await api<{ items: ItemCardData[] }>(`/items?${params}`, { signal })).items;
    },
    // Mantém a grade na tela enquanto o novo filtro carrega
    placeholderData: keepPreviousData,
  });

export const useStats = () =>
  useQuery({
    queryKey: ["items", "stats"],
    queryFn: async () => (await api<{ stats: Stats }>("/items/stats")).stats,
  });

export const useCategories = () =>
  useQuery({
    queryKey: ["items", "categories"],
    queryFn: async () => {
      const { categories } = await api<{ categories: string[] }>("/items/categories");
      return categories.sort((a, b) => a.localeCompare(b, "pt-BR"));
    },
  });

export const useItem = (id: string) =>
  useQuery({
    queryKey: ["items", "detail", id],
    queryFn: async () => (await api<{ item: Item }>(`/items/${encodeURIComponent(id)}`)).item,
  });

// A contagem de itens por tipo também muda
const invalidate = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["items"] }),
    queryClient.invalidateQueries({ queryKey: ["types"] }),
  ]);

export const useCreateItem = () =>
  useMutation({
    mutationFn: (body: ItemPayload) => api<{ item: Item }>("/items", { method: "POST", body }),
    onSuccess: invalidate,
  });

export const useUpdateItem = (id: number) =>
  useMutation({
    mutationFn: async (body: Partial<ItemPayload> & { notes?: string }) =>
      (await api<{ item: Item }>(`/items/${id}`, { method: "PATCH", body })).item,
    onSuccess: (item) => {
      queryClient.setQueryData(["items", "detail", String(id)], item);
      return invalidate();
    },
  });

export const useDeleteItem = (id: number) =>
  useMutation({
    mutationFn: () => api<void>(`/items/${id}`, { method: "DELETE" }),
  });

/** Chame depois de sair da página do item excluído, para ela não buscar um 404. */
export function forgetItem(id: number) {
  queryClient.removeQueries({ queryKey: ["items", "detail", String(id)] });
  return invalidate();
}
