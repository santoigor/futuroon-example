import type { BadgeProps } from "@/components/ui/badge";

type BadgeVariant = BadgeProps["variant"];
export type Status = keyof typeof statusLabels;

export const statusColors: Record<Status, BadgeVariant> = {
  PLANEJADA: "default",
  ATIVA: "default",
  EM_ANDAMENTO: "accent",
  FINALIZADA: "success",
  CONCLUIDA: "success",
  CANCELADA: "destructive",

  MATRICULADO: "success",
  NAO_MATRICULADO: "default",
  FORMADO: "accent",
  INTERESSADO: "accent",
  EVADIDO: "destructive",
};

const classLabels = {
  PLANEJADA: "Planejada",
  ATIVA: "Ativa",
  EM_ANDAMENTO: "Em Andamento",
  FINALIZADA: "Finalizada",
  CANCELADA: "Cancelada",
} as const;

const studentsLabels = {
  MATRICULADO: "Matriculado",
  NAO_MATRICULADO: "Não matriculado",
  FORMADO: "Concluído",
  EVADIDO: "Evadido",
  INTERESSADO: "Interessado",
  CONCLUIDA: "Concluída",
} as const;

export const statusLabels = {
  ...studentsLabels,
  ...classLabels,
};

export const statusOptions: Options[] = [
  {
    id: "PLANEJADA",
    label: "Planejada",
  },
  {
    id: "CONCLUIDA",
    label: "Concluída",
  },
  {
    id: "EM_ANDAMENTO",
    label: "Em andamento",
  },
  {
    id: "CANCELADA",
    label: "Cancelada",
  },
];
