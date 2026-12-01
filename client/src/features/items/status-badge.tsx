import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type ContentStatus } from "./model";

const COLORS: Record<ContentStatus, string> = {
  backlog: "bg-muted text-muted-foreground",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-emerald-100 text-emerald-800",
  paused: "bg-amber-100 text-amber-800",
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  return <Badge className={COLORS[status]}>{STATUS_LABELS[status]}</Badge>;
}
