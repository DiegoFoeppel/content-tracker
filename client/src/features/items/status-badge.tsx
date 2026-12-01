import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type ContentStatus } from "./model";

const COLORS: Record<ContentStatus, string> = {
  backlog: "bg-muted text-muted-foreground",
  in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  paused: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  return <Badge className={COLORS[status]}>{STATUS_LABELS[status]}</Badge>;
}
