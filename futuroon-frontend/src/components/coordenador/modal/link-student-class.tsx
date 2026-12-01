"use client";

import { Slot } from "@radix-ui/react-slot";
import { Link2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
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
import { FormSelect } from "@/components/ui/form-select";
import { enrollStudentInClass, getLookup } from "@/data-access/class";

interface LinkStudentClassDialogProps {
  studentId: string;
  studentName: string;
  defaultClassId?: string;
  children: React.ReactNode;
}

export function LinkStudentClassDialog({
  studentId,
  studentName,
  defaultClassId,
  children,
}: LinkStudentClassDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoadingClasses, setIsLoadingClasses] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [classOptions, setClassOptions] = useState<Options[]>([]);

  const { refresh } = useRouter();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let active = true;

    const loadClasses = async () => {
      setIsLoadingClasses(true);

      const classesResult = await getLookup();

      if (!active) {
        return;
      }

      if (!classesResult.success) {
        toast.error(classesResult.message);
        setClassOptions([]);
        setIsLoadingClasses(false);
        return;
      }

      const options = classesResult.data.map((schoolClass) => ({
        id: schoolClass.id,
        label: schoolClass.code,
      }));

      setClassOptions(options);

      const hasDefaultInOptions =
        !!defaultClassId &&
        options.some((option) => option.id === defaultClassId);

      if (hasDefaultInOptions) {
        setSelectedClassId(defaultClassId);
      } else if (options.length > 0) {
        setSelectedClassId(options[0].id.toString());
      }

      setIsLoadingClasses(false);
    };

    loadClasses();

    return () => {
      active = false;
    };
  }, [isOpen, defaultClassId]);

  const handleLinkStudent = async () => {
    if (!selectedClassId) {
      return;
    }

    setIsPending(true);

    const result = await enrollStudentInClass(selectedClassId, { studentId });

    if (!result.success) {
      toast.error(result.message);
      setIsPending(false);
      return;
    }

    toast.success("Aluno vinculado à turma com sucesso!");
    setIsOpen(false);
    setSelectedClassId("");
    refresh();
    setIsPending(false);
  };

  return (
    <>
      <Slot
        onClick={() => {
          setSelectedClassId("");
          setIsOpen(true);
        }}
        className="cursor-pointer"
      >
        {children}
      </Slot>

      <Dialog
        open={isOpen}
        onOpenChange={(nextOpen) => !isPending && setIsOpen(nextOpen)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link2 className="h-4 w-4" />
              Vincular aluno à turma
            </DialogTitle>
            <DialogDescription>
              Selecione uma turma para vincular <strong>{studentName}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <FormSelect
              label="Turma *"
              placeholder={
                isLoadingClasses ? "Carregando turmas..." : "Selecione"
              }
              onValueChange={(value) => {
                setSelectedClassId(value);
              }}
              options={classOptions}
              value={selectedClassId}
              disabled={isLoadingClasses || isPending}
            />

            {!isLoadingClasses && classOptions.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nenhuma turma disponível para vínculo.
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsOpen(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="accent"
              onClick={handleLinkStudent}
              disabled={
                isPending ||
                isLoadingClasses ||
                !selectedClassId ||
                classOptions.length === 0
              }
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Vincular
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
