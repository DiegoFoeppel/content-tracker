import { Progress } from "@/components/ui/progress";
import { progressLabel, type ItemCardData } from "./model";

export function ItemProgress({ item }: { item: ItemCardData }) {
  return (
    <div className="grid gap-1.5">
      <div className="flex justify-between gap-2 text-sm">
        <span>{progressLabel(item)}</span>
        <span className="font-medium tabular-nums">{item.percent}%</span>
      </div>
      <Progress value={item.percent} aria-label={`Progresso de ${item.title}`} className="h-1.5" />
    </div>
  );
}
