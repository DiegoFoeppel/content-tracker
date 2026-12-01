import { useCallback } from "react";
import { useSearchParams } from "react-router";
import type { ItemFilters } from "@/features/items/api";
import { isStatus } from "@/features/items/model";

/** Filtros do dashboard. A URL é a única fonte da verdade. */
export function useFilters() {
  const [params, setParams] = useSearchParams();
  const type = params.get("type") ?? "";
  const status = params.get("status") ?? "";

  // Valores inválidos digitados na URL são ignorados
  const filters: ItemFilters = {
    type: /^[1-9]\d{0,8}$/.test(type) ? type : "",
    status: isStatus(status) ? status : "",
    category: (params.get("category") ?? "").slice(0, 60),
    q: (params.get("q") ?? "").slice(0, 200),
  };

  const setFilter = useCallback(
    (name: keyof ItemFilters, value: string) => {
      // Lê a URL atual: a busca com atraso não pode desfazer um filtro escolhido depois
      const next = new URLSearchParams(window.location.search);
      if (value) next.set(name, value);
      else next.delete(name);
      setParams(next, { replace: true });
    },
    [setParams],
  );

  const clearFilters = useCallback(() => setParams({}, { replace: true }), [setParams]);
  const hasFilters = Object.values(filters).some(Boolean);

  return { filters, setFilter, clearFilters, hasFilters };
}
