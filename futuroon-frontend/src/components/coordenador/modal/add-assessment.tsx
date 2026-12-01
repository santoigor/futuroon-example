"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger, // Importado o Trigger
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { FormSelect } from "@/components/ui/form-select";
import { registerAssessment } from "@/data-access/instructors";
import { registerSyllabusAssessment } from "@/data-access/syllabus";
import {
  type AssessmentFormData,
  assessmentSchema,
} from "@/lib/validations/schemas";

type AssessmentTargetProps =
  | { classId: string; syllabusId?: never }
  | { classId?: never; syllabusId: string };

type AssessmentFormDialogProps = AssessmentTargetProps & {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function AddAssessmentDialog({
  classId,
  syllabusId,
  children,
  open: externalOpen,
  onOpenChange: setExternalOpen,
}: AssessmentFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { refresh } = useRouter();

  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;
  const setIsOpen = setExternalOpen || setInternalOpen;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentSchema),
    defaultValues: {
      title: "",
      type: "PROVA",
      context: classId ? "class" : "syllabus",
      date: "",
      weight: 0,
    },
  });

  useEffect(() => {
    if (!classId) {
      return;
    }

    setValue("date", new Date().toISOString().split("T")[0]);
  }, [classId, setValue]);

  const handleFormSubmit = async (data: AssessmentFormData) => {
    setLoading(true);

    let assessment: ActionResult<Assessment>;

    if (classId) {
      assessment = await registerAssessment(classId, {
        title: data.title,
        type: data.type,
        date: data.date || "",
        weight: data.weight,
      } as Assessment);
    } else if (syllabusId) {
      // For syllabus, omit the date field
      assessment = await registerSyllabusAssessment(syllabusId, {
        title: data.title,
        type: data.type,
        weight: data.weight,
      } as Assessment);
    } else {
      toast.error("Contexto inválido para cadastrar avaliação.");
      setLoading(false);
      return;
    }

    if (!assessment.success) {
      toast.error(assessment.message || "Erro ao cadastrar avaliação.");
      setLoading(false);
      return;
    }

    const successMessage = classId
      ? "Avaliação lançada com sucesso!"
      : "Avaliação cadastrada na ementa com sucesso!";

    // Close modal first
    handleClose();

    // Show success toast
    toast.success(successMessage);

    // Refresh page after mutation so server-rendered lists are updated
    if (classId || syllabusId) {
      setTimeout(() => {
        refresh();
      }, 500);
    }

    setLoading(false);
  };

  const handleClose = () => {
    reset();
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent
        onClose={handleClose}
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            {classId ? "Lançar Nova Avaliação" : "Cadastrar Nova Avaliação"}
          </DialogTitle>
          <DialogDescription>
            {classId
              ? "Preencha os dados da avaliação que será aplicada à turma"
              : "Preencha os dados da avaliação que será cadastrada na ementa"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          <FormField
            id="titulo"
            label="Título*"
            placeholder="Ex: Prova Bimestral, Trabalho em Grupo..."
            error={errors.title?.message}
            {...register("title")}
          />

          <div
            className={classId ? "grid grid-cols-1 md:grid-cols-2 gap-4" : ""}
          >
            <FormSelect
              label="Tipo *"
              error={errors.type?.message}
              onValueChange={(value) =>
                setValue("type", value as AssessmentsType)
              }
              options={assessmentTypeOptions}
              defaultValue="PROVA"
            />

            {classId && (
              <FormField
                label="Data de Realização *"
                type="date"
                error={errors.date?.message}
                {...register("date")}
              />
            )}
          </div>

          <FormField
            id="peso"
            label="Peso (% da Nota Final) *"
            type="number"
            min="0"
            max="100"
            placeholder="Ex: 30"
            error={errors.weight?.message}
            {...register("weight", { valueAsNumber: true })}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading
                ? "Salvando..."
                : classId
                  ? "Lançar Avaliação"
                  : "Cadastrar Avaliação"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export const assessmentTypeOptions = [
  { id: "PROVA", label: "Prova" },
  { id: "TRABALHO", label: "Trabalho" },
  { id: "APRESENTACAO", label: "Apresentação" },
  { id: "PARTICIPACAO", label: "Participação" },
];
