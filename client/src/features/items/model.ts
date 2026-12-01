import type { TypeIconKey } from "@/features/types/icons";

export const STATUSES = ["backlog", "in_progress", "completed", "paused"] as const;
export type ContentStatus = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<ContentStatus, string> = {
  backlog: "Quero ver",
  in_progress: "Em andamento",
  completed: "Concluído",
  paused: "Pausado",
};

export const isStatus = (value: string): value is ContentStatus =>
  (STATUSES as readonly string[]).includes(value);

export type ItemCardData = {
  id: number;
  title: string;
  typeId: number;
  type: { id: number; name: string; icon: TypeIconKey };
  status: ContentStatus;
  category: string;
  platform: string | null;
  originalUrl: string | null;
  description: string | null;
  progressCurrent: number;
  progressTotal: number | null;
  unit: string;
  percent: number;
  createdAt: string;
  updatedAt: string;
};

export type Item = ItemCardData & { notes: string | null };

export type ItemPayload = {
  title: string;
  typeId: number;
  status: ContentStatus;
  category: string;
  platform: string;
  originalUrl: string;
  description: string;
  progressCurrent: number;
  progressTotal: number | null;
  unit: string;
};

export type Stats = {
  total: number;
  inProgress: number;
  completed: number;
  completionRate: number;
};

const numberFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export function progressLabel(item: ItemCardData) {
  const current = numberFormat.format(item.progressCurrent);
  if (item.progressTotal !== null) {
    return `${current} / ${numberFormat.format(item.progressTotal)} ${item.unit}`;
  }
  return item.progressCurrent > 0 ? `${current} ${item.unit}` : "Sem total definido";
}
