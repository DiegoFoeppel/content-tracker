import { SearchIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCategories } from "@/features/items/api";
import { STATUSES, STATUS_LABELS } from "@/features/items/model";
import { useTypes } from "@/features/types/api";
import { TypeIcon } from "@/features/types/icons";
import { useFilters } from "./use-filters";

// O Radix não aceita item com valor vazio
const ALL = "__all__";
const SEARCH_DELAY_MS = 300;

export function FilterBar() {
  const { filters, setFilter, clearFilters, hasFilters } = useFilters();
  const types = useTypes();
  const categories = useCategories();

  const options = categories.data ?? [];
  // Uma categoria vinda da URL continua visível mesmo sem itens
  const categoryOptions =
    filters.category && !options.includes(filters.category)
      ? [filters.category, ...options]
      : options;

  const fromSelect = (value: string) => (value === ALL ? "" : value);

  return (
    <div className="grid grid-cols-1 gap-3">
      <Tabs value={filters.type || ALL} onValueChange={(value) => setFilter("type", fromSelect(value))}>
        <div className="overflow-x-auto pb-1">
          <TabsList aria-label="Filtrar por tipo">
            <TabsTrigger value={ALL}>Todos</TabsTrigger>
            {types.data?.map((type) => (
              <TabsTrigger key={type.id} value={String(type.id)}>
                <TypeIcon name={type.icon} />
                {type.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div className="flex flex-wrap gap-2">
        <SearchInput value={filters.q} onSearch={(value) => setFilter("q", value)} />

        <Select
          value={filters.status || ALL}
          onValueChange={(value) => setFilter("status", fromSelect(value))}
        >
          <SelectTrigger aria-label="Filtrar por status" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos os status</SelectItem>
            {STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {STATUS_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.category || ALL}
          onValueChange={(value) => setFilter("category", fromSelect(value))}
        >
          <SelectTrigger aria-label="Filtrar por categoria" className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas as categorias</SelectItem>
            {categoryOptions.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" onClick={clearFilters}>
            <XIcon />
            Limpar filtros
          </Button>
        )}
      </div>
    </div>
  );
}

/** Atualiza a URL só depois que a digitação faz uma pausa. */
function SearchInput({ value, onSearch }: { value: string; onSearch: (value: string) => void }) {
  const [text, setText] = useState(value);
  const timer = useRef<number>(undefined);

  // A URL mudou por fora (limpar filtros, botão voltar)
  useEffect(() => {
    window.clearTimeout(timer.current);
    setText(value);
  }, [value]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div className="relative min-w-56 flex-1">
      <SearchIcon className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label="Buscar por título"
        placeholder="Buscar por título..."
        className="pl-8"
        maxLength={200}
        value={text}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => onSearch(next), SEARCH_DELAY_MS);
        }}
      />
    </div>
  );
}
