import { LibraryBigIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import type { z } from "zod";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/features/theme/theme-toggle";
import type { FieldErrors } from "@/lib/api";
import { serverFieldErrors, validate } from "@/lib/form";

export type AuthField<Name extends string> = {
  name: Name;
  label: string;
  type: "text" | "email" | "password";
  autoComplete: string;
};

type AuthCardProps<Values extends Record<string, string>> = {
  title: string;
  description: string;
  submitLabel: string;
  fields: AuthField<Extract<keyof Values, string>>[];
  schema: z.ZodType<Values>;
  pending: boolean;
  error: Error | null;
  onSubmit: (values: Values) => void;
  alternative: { question: string; label: string; to: string };
};

/** Formulário centralizado usado no login e no registro. */
export function AuthCard<Values extends Record<string, string>>(props: AuthCardProps<Values>) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});
  const location = useLocation();
  const errors = { ...serverFieldErrors(props.error), ...clientErrors };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const filled = Object.fromEntries(
      props.fields.map((field) => [field.name, values[field.name] ?? ""]),
    );
    const result = validate(props.schema, filled);
    setClientErrors(result.errors ?? {});
    if (result.data) props.onSubmit(result.data);
  }

  return (
    <main className="grid min-h-svh place-content-center justify-items-center gap-6 p-4">
      <ThemeToggle className="fixed top-3 right-3" />
      <div className="flex items-center gap-2 text-xl font-semibold">
        <LibraryBigIcon className="size-6" />
        StudyHub
      </div>
      <Card className="w-[min(24rem,calc(100vw-2rem))]">
        <CardHeader>
          <CardTitle>
            <h1 className="text-lg">{props.title}</h1>
          </CardTitle>
          <CardDescription>{props.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
            {props.fields.map((field) => (
              <FormField key={field.name} label={field.label} errors={errors[field.name]}>
                {(control) => (
                  <Input
                    {...control}
                    name={field.name}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    value={values[field.name] ?? ""}
                    onChange={(event) =>
                      setValues((previous) => ({ ...previous, [field.name]: event.target.value }))
                    }
                  />
                )}
              </FormField>
            ))}
            {props.error && (
              <p role="alert" className="text-sm text-destructive">
                {props.error.message}
              </p>
            )}
            <Button type="submit" disabled={props.pending}>
              {props.pending ? "Aguarde..." : props.submitLabel}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center gap-1 text-sm text-muted-foreground">
          {props.alternative.question}
          <Link
            to={props.alternative.to}
            state={location.state}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {props.alternative.label}
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
