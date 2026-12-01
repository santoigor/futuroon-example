// Schemas de validação com Zod para formulários

import { z } from "zod";

const lessonTypes = ["TEORICA", "PRATICA", "AVALIACAO"] as const;

const optionalEmailSchema = z
  .string()
  .email("Email inválido")
  .optional()
  .or(z.literal(""));

const lessonSchema = z.object({
  title: z.string().min(3, "O título da aula deve ter pelo menos 3 caracteres"),
  description: z.string().optional(),
  duration: z.number().positive("A duração deve ser maior que zero"),
  order: z.number().int().nonnegative(),
  type: z.enum(lessonTypes),
});

const objectiveSchema = z.object({
  value: z.string(),
});

// 2. Schema Principal do Syllabus (Ementa)
export const syllabusSchema = z.object({
  title: z.string().min(5, "O título da ementa é muito curto"),
  description: z.string().min(1, "A descrição é obrigatória"),
  totalHours: z.number().min(1, "A carga horária deve ser informada"),
  objectives: z
    .array(objectiveSchema)
    .min(1, "Adicione pelo menos um objetivo"),
  courseId: z.number().int().positive("ID do módulo inválido").optional(),
  courseName: z
    .string()
    .min(3, "O nome do módulo deve ter pelo menos 3 caracteres")
    .max(100, "O nome do módulo não pode exceder 100 caracteres")
    .optional(),
  courseTagId: z.number().int().positive("ID do curso inválido").optional(),
  courseTagName: z
    .string()
    .min(3, "O nome do curso deve ter pelo menos 3 caracteres")
    .max(100, "O nome do curso não pode exceder 100 caracteres")
    .optional(),
  lessons: z
    .array(lessonSchema)
    .min(1, "A ementa deve conter pelo menos uma aula"),
});

// 3. Extração automática dos tipos para o seu TypeScript
export type SyllabusFormData = z.infer<typeof syllabusSchema>;
export type LessonData = z.infer<typeof lessonSchema>;

export type NewSyllabus = Omit<
  SyllabusFormData,
  "objectives" | "courseName" | "courseTagId" | "courseTagName"
> & {
  objectives: string[];
  courseId: number;
};

// Ensure either courseId or courseName is provided when creating/updating
export const syllabusSchemaRefined = syllabusSchema.refine(
  (data: { courseId?: number; courseName?: string }) =>
    !!data.courseId || !!data.courseName,
  {
    message: "Informe o módulo (selecione ou digite um novo)",
    path: ["courseId"],
  },
);

const assessmentType = ["PROVA", "TRABALHO", "APRESENTACAO", "PARTICIPACAO"];

export const assessmentSchema = z
  .object({
    title: z.string().min(3, "Título deve ter pelo menos 3 caracteres"),
    type: z.enum(assessmentType),
    context: z.enum(["class", "syllabus"]),
    date: z.string().optional(),
    weight: z.number().min(0).max(100, "Peso deve estar entre 0 e 100"),
  })
  .refine(
    (data: { context: string; date?: string }) => {
      // Date is required when context is "class"
      if (data.context === "class" && !data.date) {
        return false;
      }
      return true;
    },
    {
      message: "Data de realização é obrigatória para turmas",
      path: ["date"],
    },
  );

export type AssessmentFormData = z.infer<typeof assessmentSchema>;

const classStatuses = ["PLANEJADA", "EM_ANDAMENTO", "CONCLUIDA", "CANCELADA"];

// Schema para Turma
export const classSchema = z.object({
  code: z.string().min(3, "O código deve ter pelo menos 3 caracteres"),

  // Datas como string (formato ISO YYYY-MM-DD)
  startDate: z.string().min(1, "A data de início é obrigatória"),
  endDate: z.string().min(1, "A data de fim é obrigatória"),

  // Horários (formato HH:mm)
  startTime: z.string().min(1, "O horário de início é obrigatório"),
  endTime: z.string().min(1, "O horário de término é obrigatório"),

  // Dias da semana como Array de Números (0-6)
  daysOfWeek: z
    .array(z.number().min(0).max(6))
    .min(1, "Selecione pelo menos um dia da semana"),

  room: z.string().optional(),
  capacity: z.number().min(1, "A capacidade deve ser pelo menos 1").positive(),

  status: z.enum(classStatuses),

  instructorId: z.uuid("ID do instrutor inválido"),
  syllabusId: z.uuid({ message: "ID da ementa inválido" }),
});

export type ClassFormData = z.infer<typeof classSchema>;

// Schema para Coordenador
export const coordenadorSchema = z.object({
  nome: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  email: z.string().email("Email inválido").optional(),
  telefone: z.string().min(10, "Telefone inválido"),
  departamento: z.string().optional(),
});

export type CoordenadorFormData = z.infer<typeof coordenadorSchema>;

// Schema para Cadastro Completo de Aluno Interessado
export const registerStudentSchema = z
  .object({
    // Identification Information
    name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
    socialName: z.string().optional(),
    email: optionalEmailSchema,
    phone: z.string().min(10, "Telefone inválido"),
    cpf: z
      .string()
      .regex(
        /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
        "CPF inválido (formato: 000.000.000-00)",
      ),
    birthDate: z.string().min(1, "Data de nascimento é obrigatória"),

    // Background Information
    educationLevel: z.number().min(1, "Nível de escolaridade é obrigatório"),
    disability: z.string().optional(),
    ethnicityId: z.number().min(1, "Selecione uma etnia"),
    genderIdentityId: z.number().min(1, "Selecione uma identidade de gênero"),
    sexualOrientationId: z.number().min(1, "Selecione uma orientação sexual"),

    // Course of interest
    courseName: z.string(),

    // Address Information
    zipCode: z
      .string()
      .regex(/^\d{5}-\d{3}$/, "CEP inválido (formato: 00000-000)"),
    street: z.string().min(3, "Rua é obrigatória"),
    number: z.string().min(1, "Número é obrigatório"),
    complement: z.string().optional(),
    neighborhood: z.string().min(2, "Bairro é obrigatório"),
    city: z.string().min(2, "Cidade é obrigatória"),
    state: z.string().length(2, "Use a sigla do estado (ex: SP)"),

    // Documents
    identityCard: z.boolean(),
    proofOfResidence: z.boolean(),
    proofOfSchooling: z.boolean(),
    other: z.string().optional(),

    // Responsable Person Information
    responsableName: z.string().optional(),
    responsablePhone: z.string().optional(),
    responsableRelationship: z.string().optional(),

    // Emergency Contact Information
    contactName: z.string().min(3, "Nome do contato é obrigatório"),
    contactPhone: z.string().min(10, "Telefone do contato é obrigatório"),
    contactRelationship: z
      .string()
      .min(1, "Parentesco do contato é obrigatório"),

    // Health information
    allergies: z.string().optional(),
  })
  .refine(
    (data: {
      birthDate: string | number | Date;
      responsableName?: string;
      responsablePhone?: string;
      responsableRelationship?: string;
    }) => {
      const birthDate = new Date(data.birthDate);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const isUnderAge = age < 18;

      if (isUnderAge) {
        return (
          !!data.responsableName &&
          !!data.responsablePhone &&
          !!data.responsableRelationship
        );
      }
      return true;
    },
    {
      message: "Dados do responsável são obrigatórios para menores de idade",
      path: ["responsableName"],
    },
  );

export const registerInterestedStudentSchema = z.object({
  // Identification Information
  email: optionalEmailSchema,
  phone: z.string().min(10, "Telefone inválido"),
  cpf: z
    .string()
    .regex(
      /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
      "CPF inválido (formato: 000.000.000-00)",
    ),
  birthDate: z.string().min(1, "Data de nascimento é obrigatória"),

  // Background Information
  educationalLevelId: z.string().min(1, "Nível de escolaridade é obrigatório"),
  ethnicityId: z.number().min(1, "Selecione uma etnia"),
  genderIdentityId: z.number().min(1, "Selecione uma identidade de gênero"),
  sexualOrientationId: z.number().min(1, "Selecione uma orientação sexual"),

  // Course of interest
  courseName: z.string(),

  // Address Information
  zipCode: z
    .string()
    .regex(/^\d{5}-\d{3}$/, "CEP inválido (formato: 00000-000)"),
  street: z.string().min(3, "Rua é obrigatória"),
  number: z.string().min(1, "Número é obrigatório"),
  complement: z.string().optional(),
  neighborhood: z.string().min(2, "Bairro é obrigatório"),
  city: z.string().min(2, "Cidade é obrigatória"),
  state: z.string().length(2, "Use a sigla do estado (ex: SP)"),

  // Documents
  identityCard: z.boolean(),
  proofOfResidence: z.boolean(),
  proofOfSchooling: z.boolean(),
  other: z.string().optional(),

  // Responsable Person Information
  responsableName: z.string().min(3, "Nome do contato é obrigatório"),
  responsablephone: z.string().min(10, "Telefone é obrigatório"),
  relationship: z.string().min(1, "Parentesco é obrigatório"),
  type: z.string().min(1, "Tipo de contato é obrigatório"),

  // Health information
  allergies: z.string().optional(),
  disability: z.string().optional(),
});

export type registerStudentFormData = z.infer<typeof registerStudentSchema>;

const studentStatuses = [
  "INTERESSADO",
  "MATRICULADO",
  "FORMADO",
  "NAO_MATRICULADO",
  "EVADIDO",
] as const;

export const updateStudentSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  socialName: z.string().min(3, "Nome social deve ter pelo menos 3 caracteres"),
  phone: z.string().min(10, "Telefone inválido"),
  email: z.string().email("Email inválido").optional(),
  allergies: z.string().min(1, "Informe as alergias ou use 'Nenhuma'"),
  status: z.enum(studentStatuses),
  educationalLevelId: z.number().min(1, "Nível de escolaridade é obrigatório"),
  personalInformation: z.object({
    cpf: z
      .string()
      .regex(
        /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
        "CPF inválido (formato: 000.000.000-00)",
      ),
    birthDate: z.string().min(1, "Data de nascimento é obrigatória"),
    disability: z.string().min(1, "Informe a deficiência ou use 'Nenhuma'"),
    ethnicityId: z.number().min(1, "Selecione uma etnia"),
    genderIdentityId: z.number().min(1, "Selecione uma identidade de gênero"),
    sexualOrientationId: z.number().min(1, "Selecione uma orientação sexual"),
    address: z.object({
      id: z.string().optional(),
      zipCode: z
        .string()
        .regex(/^\d{5}-\d{3}$/, "CEP inválido (formato: 00000-000)"),
      street: z.string().min(3, "Rua é obrigatória"),
      number: z.string().min(1, "Número é obrigatório"),
      complement: z.string().optional(),
      neighborhood: z.string().min(2, "Bairro é obrigatório"),
      city: z.string().min(2, "Cidade é obrigatória"),
      state: z.string().length(2, "Use a sigla do estado (ex: SP)"),
    }),
  }),
  submittedDocuments: z.object({
    identityCard: z.boolean(),
    proofOfResidence: z.boolean(),
    proofOfSchooling: z.boolean(),
    other: z.string().optional(),
  }),
  contacts: z
    .array(
      z.object({
        id: z.string().optional(),
        name: z.string().min(3, "Nome do contato é obrigatório"),
        relationship: z.string().min(1, "Parentesco é obrigatório"),
        phone: z.string().min(10, "Telefone do contato é obrigatório"),
        type: z.string().min(1, "Tipo do contato é obrigatório"),
      }),
    )
    .min(1, "Informe pelo menos um contato"),
});

export type UpdateStudentFormData = z.infer<typeof updateStudentSchema>;

export const linkClassSchema = z.object({
  classId: z.string().min(1, "campo obrigatório"),
});

export type LinkClassFormData = z.infer<typeof linkClassSchema>;

// Schema para Login
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  senha: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

const lessonsType = ["TEORICA", "PRATICA", "AVALIACAO"] as LessonsType[];

export const editLessonSchema = z.object({
  title: z.string().min(1, "O título é obrigatório"),
  description: z.string().nullable(),
  duration: z.number().min(1, "A duração deve ser de pelo menos 1 hora"),
  type: z.enum(lessonsType),
});

export type EditLessonFormData = z.infer<typeof editLessonSchema>;

const attendance = ["PRESENTE", "AUSENTE", "JUSTIFICADO", "ABONADO"];

export const journalAttendanceSchema = z.object({
  enrollmentId: z.uuid("ID de matrícula inválido"),
  status: z.enum(attendance),
  justification: z.string().optional(),
  studentName: z.string().optional(),
});

export const lessonJournalSchema = z.object({
  lessonId: z.uuid("Selecione uma aula da ementa"),
  date: z.string().min(1, "Data é obrigatória"),
  type: z.enum(lessonsType),
  content: z.string().min(10, "Descreva melhor o conteúdo abordado"),
  summary: z.string().min(10, "O resumo deve ser mais detalhado"),
  observations: z.string().optional(),
  attendances: z
    .array(journalAttendanceSchema)
    .min(1, "A lista de presença é obrigatória"),
});

export type LessonJournalFormData = z.infer<typeof lessonJournalSchema>;

const studentNoteTypes = [
  "GERAL",
  "COMPORTAMENTO",
  "DESEMPENHO",
  "ALERTA",
] as const;

export const studentPedagogicalNoteSchema = z.object({
  classId: z.string().min(1, "Selecione uma turma"),
  type: z.enum(studentNoteTypes),
  title: z.string().trim().min(1, "Informe o título da anotação"),
  observation: z.string().trim().min(1, "Informe a observação"),
});

export type StudentPedagogicalNoteFormData = z.infer<
  typeof studentPedagogicalNoteSchema
>;

// Schema para Lançar Notas de Avaliação
const gradeSchema = z.object({
  enrollmentId: z.string().uuid("ID de matrícula inválido"),
  score: z
    .number()
    .min(0, "Nota deve ser no mínimo 0")
    .max(100, "Nota deve ser no máximo 100"),
  feedback: z.string().optional(),
});

export const submitGradesSchema = z.object({
  assessmentId: z.string().uuid("ID de avaliação inválido"),
  grades: z.array(gradeSchema).min(1, "Adicione pelo menos uma nota"),
});

export type SubmitGradesFormData = z.infer<typeof submitGradesSchema>;
export type GradeInputData = z.infer<typeof gradeSchema>;
