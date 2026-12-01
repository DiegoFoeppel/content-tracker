import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ContentType } from "@/features/types/api";
import { TypeIcon } from "@/features/types/icons";
import type { FieldErrors } from "@/lib/api";
import { serverFieldErrors, validate } from "@/lib/form";
import { itemSchema, type ItemFormValues } from "./form-values";
import { STATUSES, STATUS_LABELS, type ItemPayload } from "./model";

type ItemFormProps = {
  initialValues: ItemFormValues;
  types: ContentType[];
  categories: string[];
  submitLabel: string;
  pending: boolean;
  error: Error | null;
  /** Se devolver valores, o formulário passa a mostrá-los como o estado salvo. */
  onSubmit: (payload: ItemPayload) => Promise<ItemFormValues | void>;
  /** Quando `true`, o botão só habilita depois de alguma alteração. */
  requireChanges?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  children?: ReactNode;
};

export function ItemForm(props: ItemFormProps) {
  const [saved, setSaved] = useState(props.initialValues);
  const [values, setValues] = useState(props.initialValues);
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});
  const categoriesId = useId();
  const errors = { ...serverFieldErrors(props.error), ...clientErrors };
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);

  const { onDirtyChange } = props;
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);

  const set = (name: keyof ItemFormValues, value: string) =>
    setValues((previous) => ({ ...previous, [name]: value }));

  const input = (name: keyof ItemFormValues) => ({
    name,
    value: values[name],
    onChange: (event: { target: { value: string } }) => set(name, event.target.value),
  });

  /** Trocar o tipo sugere a unidade dele, sem sobrescrever uma unidade personalizada. */
  function changeType(typeId: string) {
    setValues((previous) => {
      const defaultUnit = (id: string) =>
        props.types.find((type) => String(type.id) === id)?.defaultUnit ?? "";
      const keepUnit = previous.unit !== "" && previous.unit !== defaultUnit(previous.typeId);
      return { ...previous, typeId, unit: keepUnit ? previous.unit : defaultUnit(typeId) };
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = validate(itemSchema, values);
    setClientErrors(result.errors ?? {});
    if (!result.data) return;

    try {
      const next = await props.onSubmit(result.data);
      if (next) {
        setSaved(next);
        setValues(next);
      }
    } catch {
      // O erro chega pela prop `error`
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset disabled={props.pending} className="grid gap-4 sm:grid-cols-6">
        <FormField label="Título" errors={errors.title} className="sm:col-span-6">
          {(control) => <Input {...control} {...input("title")} />}
        </FormField>

        <FormField label="Tipo" errors={errors.typeId} className="sm:col-span-3">
          {(control) => (
            <Select
              value={values.typeId}
              // O Radix dispara "" quando o select nativo oculto ainda não tem opções
              onValueChange={(value) => value && changeType(value)}
            >
              <SelectTrigger {...control} className="w-full">
                <SelectValue placeholder="Escolha" />
              </SelectTrigger>
              <SelectContent>
                {props.types.map((type) => (
                  <SelectItem key={type.id} value={String(type.id)}>
                    <TypeIcon name={type.icon} />
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>

        <FormField label="Status" errors={errors.status} className="sm:col-span-3">
          {(control) => (
            <Select value={values.status} onValueChange={(value) => value && set("status", value)}>
              <SelectTrigger {...control} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>

        <FormField label="Concluído até agora" errors={errors.progressCurrent} className="sm:col-span-2">
          {(control) => (
            <Input {...control} {...input("progressCurrent")} inputMode="decimal" placeholder="0" />
          )}
        </FormField>
        <FormField label="Total (opcional)" errors={errors.progressTotal} className="sm:col-span-2">
          {(control) => (
            <Input {...control} {...input("progressTotal")} inputMode="decimal" placeholder="100" />
          )}
        </FormField>
        <FormField label="Unidade" errors={errors.unit} className="sm:col-span-2">
          {(control) => <Input {...control} {...input("unit")} placeholder="aulas, páginas..." />}
        </FormField>

        <FormField label="Categoria" errors={errors.category} className="sm:col-span-3">
          {(control) => (
            <>
              <Input
                {...control}
                {...input("category")}
                list={categoriesId}
                placeholder="Backend, Alemão..."
              />
              <datalist id={categoriesId}>
                {props.categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </>
          )}
        </FormField>
        <FormField label="Plataforma (opcional)" errors={errors.platform} className="sm:col-span-3">
          {(control) => (
            <Input {...control} {...input("platform")} placeholder="Udemy, Kindle, YouTube..." />
          )}
        </FormField>

        <FormField label="Link original (opcional)" errors={errors.originalUrl} className="sm:col-span-6">
          {(control) => (
            <Input {...control} {...input("originalUrl")} type="url" placeholder="https://" />
          )}
        </FormField>

        <FormField label="Descrição (opcional)" errors={errors.description} className="sm:col-span-6">
          {(control) => <Textarea {...control} {...input("description")} rows={3} />}
        </FormField>

        {props.error && (
          <p role="alert" className="text-sm text-destructive sm:col-span-6">
            {props.error.message}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2 sm:col-span-6">
          {props.children}
          <Button type="submit" disabled={props.requireChanges && !dirty}>
            {props.pending ? "Salvando..." : props.submitLabel}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
