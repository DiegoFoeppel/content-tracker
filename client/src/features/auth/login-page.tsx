import { z } from "zod";
import { useLogin } from "./api";
import { AuthCard } from "./auth-card";

const schema = z.object({
  email: z.string().trim().pipe(z.email("E-mail inválido")),
  password: z.string().min(1, "Informe a senha"),
});

export function LoginPage() {
  const login = useLogin();

  return (
    <AuthCard
      title="Entrar"
      description="Acesse seus conteúdos de estudo."
      submitLabel="Entrar"
      schema={schema}
      fields={[
        { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
        { name: "password", label: "Senha", type: "password", autoComplete: "current-password" },
      ]}
      pending={login.isPending}
      error={login.error}
      onSubmit={(values) => login.mutate(values)}
      alternative={{ question: "Ainda não tem conta?", label: "Criar conta", to: "/register" }}
    />
  );
}
