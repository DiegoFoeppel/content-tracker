import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/states";
import { useItems } from "@/features/items/api";
import { ItemCard } from "@/features/items/item-card";
import { NewItemDialog } from "@/features/items/new-item-dialog";
import { FilterBar } from "./filter-bar";
import { StatsCards } from "./stats-cards";
import { useFilters } from "./use-filters";

const GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

export function DashboardPage() {
  const { filters } = useFilters();

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Meus conteúdos</h1>
        <NewItemDialog defaultTypeId={filters.type} />
      </div>
      <StatsCards />
      <FilterBar />
      <ItemGrid />
    </div>
  );
}

function ItemGrid() {
  const { filters, clearFilters, hasFilters } = useFilters();
  const items = useItems(filters);

  if (items.isPending) {
    return (
      <div className={GRID} role="status" aria-label="Carregando conteúdos">
        {[1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-52 rounded-xl" />
        ))}
      </div>
    );
  }

  if (items.isError) {
    return <ErrorState error={items.error} onRetry={() => void items.refetch()} />;
  }

  if (items.data.length === 0) {
    return hasFilters ? (
      <EmptyState title="Nada encontrado com esses filtros">
        <Button variant="outline" onClick={clearFilters}>
          Limpar filtros
        </Button>
      </EmptyState>
    ) : (
      <EmptyState title="Nenhum conteúdo ainda">
        <p className="text-sm text-muted-foreground">
          Use o botão “Novo conteúdo” para adicionar um curso, livro ou o que estiver estudando.
        </p>
      </EmptyState>
    );
  }

  return (
    <ul className={GRID} aria-busy={items.isPlaceholderData}>
      {items.data.map((item) => (
        <li key={item.id}>
          <ItemCard item={item} />
        </li>
      ))}
    </ul>
  );
}
