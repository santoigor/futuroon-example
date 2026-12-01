"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Slot } from "@radix-ui/react-slot";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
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
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { FormSelect } from "@/components/ui/form-select";
import { editLesson } from "@/data-access/lesson";
import { handleServerErrors } from "@/lib/helpers/handle-server-errors";
import {
  type EditLessonFormData,
  editLessonSchema,
} from "@/lib/validations/schemas";
import { lessonTypeOptions } from "../syllabus-registration-form";

interface EditLessonDialogProps {
  lesson: Lesson;
  children: React.ReactNode;
}

export function EditLessonDialog({ lesson, children }: EditLessonDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { refresh } = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    setError,
  } = useForm<EditLessonFormData>({
    resolver: zodResolver(editLessonSchema),
    defaultValues: {
      title: lesson.title,
      description: lesson.description,
      duration: lesson.duration,
      type: lesson.type,
    },
  });

  const onSubmit = async (data: EditLessonFormData) => {
    const result = await editLesson(lesson.id, data);

    if (!result.success) {
      if (result.errors) {
        handleServerErrors(result.errors, setError);
      }

      toast.error(result.message);
      return;
    }

    toast.success("Aula alterada com sucesso!");
    setIsOpen(false);
    refresh();
  };

  return (
    <>
      <Slot onClick={() => setIsOpen(true)} className="cursor-pointer">
        {children}
      </Slot>

      <Dialog
        open={isOpen}
        onOpenChange={(val) => !isSubmitting && setIsOpen(val)}
      >
        <DialogContent
          onClose={() => setIsOpen(false)}
          className="sm:max-w-125"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Editar Aula
            </DialogTitle>
            <DialogDescription>
              Ajuste as informações da aula. As alterações serão salvas
              imediatamente.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              label="Título"
              placeholder="Ex: João da Silva"
              error={errors.title?.message}
              {...register("title")}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Duração (horas)"
                type="number"
                placeholder="Ex: João da Silva"
                error={errors.duration?.message}
                {...register("duration")}
              />

              <FormSelect
                label="Tipo"
                placeholder="Selecione"
                error={errors.type?.message}
                onValueChange={(value) =>
                  setValue("type", value as LessonsType)
                }
                options={lessonTypeOptions}
                defaultValue={lesson.type}
              />
            </div>

            <FormField
              label="Descrição"
              placeholder="Ex: João da Silva"
              error={errors.description?.message}
              {...register("description")}
            />

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsOpen(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting} variant="accent">
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Salvar Alterações
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
