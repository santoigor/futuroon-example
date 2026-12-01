import { z } from "zod";

const addressSchema = z.object({
  zipCode: z
    .string()
    .regex(/^\d{5}-?\d{3}$/, "CEP invalido (formato: 00000-000)"),
  street: z.string().min(2, "Rua e obrigatoria"),
  number: z.string().min(1, "Numero e obrigatorio"),
  complement: z.string().optional(),
  neighborhood: z.string().min(2, "Bairro e obrigatorio"),
  city: z.string().min(2, "Cidade e obrigatoria"),
  state: z.string().length(2, "Use a sigla do estado (ex: RJ)"),
});

export const registerVolunteerSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  email: z.email("Email invalido"),
  phone: z.string().min(10, "Telefone invalido"),
  birthDate: z.string().min(1, "Data de nascimento e obrigatoria"),
  genderIdentityId: z.number().min(1, "Selecione uma identidade de genero"),
  ethnicityId: z.number().min(1, "Selecione uma etnia"),
  cpf: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length === 11, "CPF invalido"),
  address: addressSchema,
  areaOfInterest: z.string().min(3, "Area de interesse e obrigatoria"),
  motivation: z.string().min(5, "Motivacao e obrigatoria"),
  skills: z.string().min(3, "Informe suas habilidades"),
  availability: z.string().min(3, "Disponibilidade e obrigatoria"),
  hasExperience: z.boolean(),
  source: z.string().min(2, "Origem e obrigatoria"),
});

export type RegisterVolunteerFormInput = z.infer<
  typeof registerVolunteerSchema
>;
