import { CircleCheckIcon, ClockIcon, LibraryBigIcon, PercentIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useStats } from "@/features/items/api";

/** KPIs do acervo inteiro: não mudam com os filtros. */
export function StatsCards() {
  const { data } = useStats();

  const cards = [
    { label: "Total de itens", value: data?.total, icon: LibraryBigIcon },
    { label: "Em andamento", value: data?.inProgress, icon: ClockIcon },
    { label: "Concluídos", value: data?.completed, icon: CircleCheckIcon },
    {
      label: "Taxa de conclusão",
      value: data && `${data.completionRate}%`,
      icon: PercentIcon,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, icon: Icon }) => (
        <Card key={label} size="sm">
          <CardHeader className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm font-normal text-muted-foreground">{label}</CardTitle>
            <Icon className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="text-2xl font-semibold tabular-nums">
            {value ?? <Skeleton className="h-8 w-12" />}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
