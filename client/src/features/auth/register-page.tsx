import { z } from "zod";
import { useRegister } from "./api";
import { AuthCard } from "./auth-card";

const schema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(100, "Máximo de 100 caracteres"),
  email: z.string().trim().pipe(z.email("E-mail inválido")),
  // O limite superior (72 bytes do bcrypt) é validado pelo servidor
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres"),
});

export function RegisterPage() {
  const register = useRegister();

  return (
    <AuthCard
      title="Criar conta"
      description="Leva menos de um minuto."
      submitLabel="Criar conta"
      schema={schema}
      fields={[
        { name: "name", label: "Nome", type: "text", autoComplete: "name" },
        { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
        { name: "password", label: "Senha", type: "password", autoComplete: "new-password" },
      ]}
      pending={register.isPending}
      error={register.error}
      onSubmit={(values) => register.mutate(values)}
      alternative={{ question: "Já tem conta?", label: "Entrar", to: "/login" }}
    />
  );
}
