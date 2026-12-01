import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useTypes } from "@/features/types/api";
import { useCategories, useCreateItem } from "./api";
import { emptyValues } from "./form-values";
import { ItemForm } from "./item-form";

/** @param defaultTypeId tipo da aba selecionada no dashboard */
export function NewItemDialog({ defaultTypeId }: { defaultTypeId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusIcon />
          Novo conteúdo
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-h-[90svh] overflow-y-auto sm:max-w-2xl"
        // Um clique fora não pode descartar o que foi digitado
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Novo conteúdo</DialogTitle>
          <DialogDescription>Só título, tipo, categoria e unidade são obrigatórios.</DialogDescription>
        </DialogHeader>
        <NewItemForm defaultTypeId={defaultTypeId} onCreated={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function NewItemForm(props: { defaultTypeId: string; onCreated: () => void }) {
  const types = useTypes();
  const categories = useCategories();
  const create = useCreateItem();

  if (types.isPending) return <p className="text-sm text-muted-foreground">Carregando...</p>;
  if (types.isError) return <p className="text-sm text-destructive">{types.error.message}</p>;

  const initialType =
    types.data.find((type) => String(type.id) === props.defaultTypeId) ?? types.data[0];

  if (!initialType) {
    return (
      <p className="text-sm">
        Você não tem nenhum tipo de conteúdo.{" "}
        <Link to="/types" className="font-medium underline">
          Crie um primeiro
        </Link>
        .
      </p>
    );
  }

  return (
    <ItemForm
      initialValues={{
        ...emptyValues,
        typeId: String(initialType.id),
        unit: initialType.defaultUnit,
      }}
      types={types.data}
      categories={categories.data ?? []}
      submitLabel="Adicionar"
      pending={create.isPending}
      error={create.error}
      onSubmit={async (payload) => {
        await create.mutateAsync(payload);
        toast.success("Conteúdo adicionado");
        props.onCreated();
      }}
    >
      <DialogClose asChild>
        <Button type="button" variant="outline">
          Cancelar
        </Button>
      </DialogClose>
    </ItemForm>
  );
}
