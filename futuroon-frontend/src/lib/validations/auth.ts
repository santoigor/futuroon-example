import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("E-mail inválido").min(1, "E-mail é obrigatório"),
  password: z.string().min(1, "Insira sua senha"),
});

export type LoginInput = z.infer<typeof loginSchema>;
