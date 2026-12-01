import { Loader2Icon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function FullPageLoading() {
  return (
    <div className="grid min-h-svh place-items-center" role="status" aria-label="Carregando">
      <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-3 rounded-xl border border-dashed p-10 text-center">
      <p className="font-medium">{title}</p>
      {children}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div role="alert">
      <EmptyState title={error.message}>
        <Button variant="outline" onClick={onRetry}>
          Tentar de novo
        </Button>
      </EmptyState>
    </div>
  );
}
