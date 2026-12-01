import { ArrowLeftIcon, ExternalLinkIcon, Trash2Icon } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { Link, useBlocker, useLocation, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, ErrorState } from "@/components/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { forgetItem, useCategories, useDeleteItem, useItem, useUpdateItem } from "@/features/items/api";
import { toValues } from "@/features/items/form-values";
import { ItemForm } from "@/features/items/item-form";
import { ItemProgress } from "@/features/items/item-progress";
import type { Item } from "@/features/items/model";
import { StatusBadge } from "@/features/items/status-badge";
import { useTypes, type ContentType } from "@/features/types/api";
import { TypeIcon } from "@/features/types/icons";
import { ApiError } from "@/lib/api";
import { useUnloadWarning } from "@/lib/use-unload-warning";
import { NotesEditor } from "./notes-editor";

const originSchema = z.object({ from: z.string().startsWith("?") });

/** Volta para o dashboard com os mesmos filtros de onde o usuário veio. */
function useDashboardPath() {
  const state = originSchema.safeParse(useLocation().state);
  return state.success ? `/${state.data.from}` : "/";
}

export function ItemDetailPage() {
  const { id = "" } = useParams();
  const item = useItem(id);
  const types = useTypes();
  const dashboard = useDashboardPath();

  const error = item.error ?? types.error;
  const notFound = item.error instanceof ApiError && [400, 404].includes(item.error.status);

  let content;
  if (item.data && types.data) {
    content = <ItemDetail key={item.data.id} item={item.data} types={types.data} />;
  } else if (notFound) {
    content = <EmptyState title="Item não encontrado" />;
  } else if (error) {
    content = (
      <ErrorState
        error={error}
        onRetry={() => {
          void item.refetch();
          void types.refetch();
        }}
      />
    );
  } else {
    content = <Skeleton className="h-96 rounded-xl" />;
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <Button asChild variant="ghost" size="sm" className="justify-self-start">
        <Link to={dashboard}>
          <ArrowLeftIcon />
          Voltar
        </Link>
      </Button>
      {content}
    </div>
  );
}

function ItemDetail({ item, types }: { item: Item; types: ContentType[] }) {
  const categories = useCategories();
  const update = useUpdateItem(item.id);
  const remove = useDeleteItem(item.id);
  const navigate = useNavigate();
  const dashboard = useDashboardPath();

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [formDirty, setFormDirty] = useState(false);
  const [notesDirty, setNotesDirty] = useState(false);
  const deleted = useRef(false);

  const dirty = formDirty || notesDirty;
  const blocker = useBlocker(
    useCallback(() => dirty && !deleted.current, [dirty]),
  );

  // Cobre fechar ou recarregar a aba
  useUnloadWarning(dirty);

  async function deleteItem() {
    setConfirmingDelete(false);
    try {
      await remove.mutateAsync();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível excluir");
      return;
    }
    deleted.current = true;
    await navigate(dashboard, { replace: true });
    toast.success("Item excluído");
    await forgetItem(item.id);
  }

  return (
    <>
      <header className="grid grid-cols-1 gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            <TypeIcon name={item.type.icon} />
            {item.type.name}
          </Badge>
          <StatusBadge status={item.status} />
        </div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="min-w-0 text-2xl font-semibold break-words">{item.title}</h1>
          <div className="flex gap-2">
            {item.originalUrl && (
              <Button asChild variant="outline">
                <a href={item.originalUrl} target="_blank" rel="noopener noreferrer">
                  Abrir original
                  <ExternalLinkIcon />
                </a>
              </Button>
            )}
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => setConfirmingDelete(true)}
            >
              <Trash2Icon />
              Excluir
            </Button>
          </div>
        </div>
        <ItemProgress item={item} />
      </header>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>Informações</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ItemForm
              initialValues={toValues(item)}
              types={types}
              categories={categories.data ?? []}
              submitLabel="Salvar alterações"
              requireChanges
              pending={update.isPending}
              error={update.error}
              onDirtyChange={setFormDirty}
              onSubmit={async (payload) => {
                const updated = await update.mutateAsync(payload);
                toast.success("Alterações salvas");
                // O servidor pode ter ajustado status e progresso
                return toValues(updated);
              }}
            />
          </CardContent>
        </Card>
        <NotesEditor item={item} onDirtyChange={setNotesDirty} />
      </div>

      <ConfirmDialog
        open={confirmingDelete}
        title="Excluir este item?"
        description={`“${item.title}” e as anotações dele serão apagados. Não dá para desfazer.`}
        confirmLabel="Excluir"
        onConfirm={() => void deleteItem()}
        onCancel={() => setConfirmingDelete(false)}
      />
      <ConfirmDialog
        open={blocker.state === "blocked"}
        title="Sair sem salvar?"
        description="Há alterações que ainda não foram salvas."
        confirmLabel="Descartar e sair"
        onConfirm={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      />
    </>
  );
}
