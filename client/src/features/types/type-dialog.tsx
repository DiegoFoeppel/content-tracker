import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { cn } from "cn";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { FieldErrors } from "@/lib/api";
import { serverFieldErrors, validate } from "@/lib/form";
import { useSaveType, type ContentType, type TypeInput } from "./api";
import { TYPE_ICONS, TYPE_ICON_KEYS, TypeIcon } from "./icons";

const schema = z.object({
  name: z.string().trim().min(1, "Campo obrigatório").max(40, "Máximo de 40 caracteres"),
  icon: z.enum(TYPE_ICON_KEYS),
  defaultUnit: z.string().trim().min(1, "Campo obrigatório").max(20, "Máximo de 20 caracteres"),
});

type TypeDialogProps = {
  /** Ausente = criar um tipo novo. */
  type?: ContentType;
  onClose: () => void;
};

export function TypeDialog({ type, onClose }: TypeDialogProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{type ? "Editar tipo" : "Novo tipo"}</DialogTitle>
          <DialogDescription>
            A unidade é só uma sugestão: cada item pode usar a sua.
          </DialogDescription>
        </DialogHeader>
        <TypeForm type={type} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}

function TypeForm({ type, onClose }: TypeDialogProps) {
  const [values, setValues] = useState<TypeInput>({
    name: type?.name ?? "",
    icon: type?.icon ?? "file",
    defaultUnit: type?.defaultUnit ?? "",
  });
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});
  const save = useSaveType(type?.id);
  const errors = { ...serverFieldErrors(save.error), ...clientErrors };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = validate(schema, values);
    setClientErrors(result.errors ?? {});
    if (!result.data) return;

    save.mutate(result.data, {
      onSuccess: () => {
        toast.success(type ? "Tipo atualizado" : "Tipo criado");
        onClose();
      },
    });
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
      <FormField label="Nome" errors={errors.name}>
        {(control) => (
          <Input
            {...control}
            placeholder="Podcast, Artigo..."
            value={values.name}
            onChange={(event) => setValues({ ...values, name: event.target.value })}
          />
        )}
      </FormField>

      <FormField label="Unidade de progresso" errors={errors.defaultUnit}>
        {(control) => (
          <Input
            {...control}
            placeholder="episódios, capítulos, horas..."
            value={values.defaultUnit}
            onChange={(event) => setValues({ ...values, defaultUnit: event.target.value })}
          />
        )}
      </FormField>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Ícone</legend>
        <div className="flex flex-wrap gap-2">
          {TYPE_ICON_KEYS.map((key) => (
            <label
              key={key}
              title={TYPE_ICONS[key].label}
              className={cn(
                "grid size-9 cursor-pointer place-items-center rounded-lg border has-focus-visible:ring-2 has-focus-visible:ring-ring",
                values.icon === key && "border-primary bg-primary text-primary-foreground",
              )}
            >
              <input
                type="radio"
                name="icon"
                className="sr-only"
                aria-label={TYPE_ICONS[key].label}
                checked={values.icon === key}
                onChange={() => setValues({ ...values, icon: key })}
              />
              <TypeIcon name={key} className="size-4" />
            </label>
          ))}
        </div>
      </fieldset>

      {save.error && (
        <p role="alert" className="text-sm text-destructive">
          {save.error.message}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
