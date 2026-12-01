import { z } from "zod";

export const bootstrapAdminSchema = z.object({
  name: z.string().trim().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().trim().email("Informe um email válido").toLowerCase(),
});

export type BootstrapAdminFormInput = z.input<typeof bootstrapAdminSchema>;
export type BootstrapAdminFormData = z.output<typeof bootstrapAdminSchema>;
