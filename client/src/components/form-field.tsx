import { useId, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

type ControlProps = {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
};

type FormFieldProps = {
  label: string;
  errors?: string[];
  className?: string;
  /** Recebe os atributos que ligam o controle ao rótulo e à mensagem de erro. */
  children: (props: ControlProps) => ReactNode;
};

export function FormField({ label, errors, className, children }: FormFieldProps) {
  const id = useId();
  const error = errors?.[0];
  const errorId = `${id}-error`;

  return (
    <div className={cn("grid content-start gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": error ? errorId : undefined })}
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
