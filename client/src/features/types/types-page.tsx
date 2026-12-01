import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteType, useTypes, type ContentType } from "./api";
import { TypeIcon } from "./icons";
import { TypeDialog } from "./type-dialog";

type Editing = { type?: ContentType } | null;

export function TypesPage() {
  const types = useTypes();
  const remove = useDeleteType();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<ContentType | null>(null);

  function confirmDelete(type: ContentType) {
    setDeleting(null);
    remove.mutate(type.id, {
      onSuccess: () => toast.success("Tipo excluído"),
      onError: (error) => toast.error(error.message),
    });
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Tipos de conteúdo</h1>
          <p className="text-sm text-muted-foreground">
            Cada tipo vira uma aba no dashboard. Para excluir um, ele precisa estar sem itens.
          </p>
        </div>
        <Button onClick={() => setEditing({})}>
          <PlusIcon />
          Novo tipo
        </Button>
      </div>

      {types.isPending ? (
        <Skeleton className="h-40 rounded-xl" />
      ) : types.isError ? (
        <ErrorState error={types.error} onRetry={() => void types.refetch()} />
      ) : types.data.length === 0 ? (
        <EmptyState title="Nenhum tipo cadastrado" />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {types.data.map((type) => (
            <li key={type.id}>
              <Card size="sm">
                <CardContent className="flex items-center gap-3">
                  <TypeIcon name={type.icon} className="size-5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{type.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {type.itemCount === 0 ? (
                        "Sem itens"
                      ) : (
                        <Link to={`/?type=${type.id}`} className="underline underline-offset-4">
                          {type.itemCount} {type.itemCount === 1 ? "item" : "itens"}
                        </Link>
                      )}
                      {` · em ${type.defaultUnit}`}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Editar ${type.name}`}
                    onClick={() => setEditing({ type })}
                  >
                    <PencilIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Excluir ${type.name}`}
                    title={type.itemCount > 0 ? "Este tipo tem itens" : undefined}
                    disabled={type.itemCount > 0 || remove.isPending}
                    onClick={() => setDeleting(type)}
                  >
                    <Trash2Icon />
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {editing && <TypeDialog type={editing.type} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={deleting !== null}
        title="Excluir este tipo?"
        description={`O tipo “${deleting?.name ?? ""}” será removido.`}
        confirmLabel="Excluir"
        onConfirm={() => deleting && confirmDelete(deleting)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
