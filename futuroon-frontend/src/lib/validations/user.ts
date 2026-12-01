import { z } from "zod";

export const RoleEnum = z.enum([
  "COORDINATOR",
  "ADMIN",
  "HUMAN_RESOURCES",
  "INSTRUTOR",
  "DEVELOPER",
]);
export type Role = z.infer<typeof RoleEnum>;

export const userSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  email: z.email("E-mail inválido"),
  roles: z.array(RoleEnum).min(1, "Selecione pelo menos um papel"),
});

export type UserFormData = z.infer<typeof userSchema>;
