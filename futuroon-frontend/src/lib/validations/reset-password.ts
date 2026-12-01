import { z } from "zod";

export const resetPasswordSchema = z
  .object({
    novaSenha: z
      .string()
      .min(6, "A senha deve ter no mínimo 6 caracteres")
      .max(100, "A senha deve ter no máximo 100 caracteres"),
    confirmarSenha: z.string().min(1, "Confirme sua senha"),
  })
  .refine((data) => data.novaSenha === data.confirmarSenha, {
    message: "As senhas não coincidem",
    path: ["confirmarSenha"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
