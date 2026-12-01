import { z } from "zod";

export const profileSchema = z.object({
  fullName: z.string().min(3, "Nome completo é obrigatório"),
  phoneNumber: z.string().min(10, "Telefone inválido (mínimo 10 dígitos)"),
  birthDate: z.string().refine((date) => !Number.isNaN(Date.parse(date)), {
    message: "Data de nascimento inválida",
  }),
  ethnicRacialIdentificationId: z.coerce.number().min(1, "Selecione uma opção"),

  // Objeto de Endereço Aninhado conforme o Swagger
  address: z.object({
    street: z.string().min(1, "Rua é obrigatória"),
    number: z.string().min(1, "Número é obrigatório"),
    complement: z.string().optional().or(z.literal("")),
    neighborhood: z.string().min(1, "Bairro é obrigatório"),
    city: z.string().min(1, "Cidade é obrigatória"),
    state: z.string().length(2, "Use a sigla do estado (ex: RJ)"),
    zipCode: z.string().min(8, "CEP inválido").max(9),
  }),
});

export type ProfileInput = z.infer<typeof profileSchema>;
