"use client";

import { Slot } from "@radix-ui/react-slot";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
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
import { updateStudentStatus } from "@/data-access/student";

interface UpdateStudentStatusDialogProps {
  studentId: string;
  studentName: string;
  currentStatus: StudentStatus;
  children: React.ReactNode;
}

const studentStatusOptions: Options[] = [
  { id: "INTERESSADO", label: "Interessado" },
  { id: "MATRICULADO", label: "Matriculado" },
  { id: "FORMADO", label: "Formado" },
  { id: "NAO_MATRICULADO", label: "Não matriculado" },
  { id: "EVADIDO", label: "Evadido" },
];

export function UpdateStudentStatusDialog({
  studentId,
  studentName,
  currentStatus,
  children,
}: UpdateStudentStatusDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [selectedStatus, setSelectedStatus] =
    useState<StudentStatus>(currentStatus);

  const { refresh } = useRouter();

  const handleUpdate = async () => {
    if (selectedStatus === currentStatus) {
      setIsOpen(false);
      return;
    }

    setIsPending(true);

    const result = await updateStudentStatus(studentId, selectedStatus);

    if (!result.success) {
      toast.error(result.message);
      setIsPending(false);
      return;
    }

    toast.success("Status do aluno atualizado!");
    setIsOpen(false);
    refresh();
    setIsPending(false);
  };

  return (
    <>
      <Slot
        onClick={() => {
          setSelectedStatus(currentStatus);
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
        <DialogContent onClose={() => {}} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Alterar Status do Aluno</DialogTitle>
            <DialogDescription>
              Selecione o novo status para <strong>{studentName}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <FormSelect
              label="Status *"
              placeholder="Selecione"
              onValueChange={(value) => {
                setSelectedStatus(value as StudentStatus);
              }}
              options={studentStatusOptions}
              value={selectedStatus}
              disabled={isPending}
            />
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setIsOpen(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button
              variant="accent"
              onClick={handleUpdate}
              disabled={isPending || selectedStatus === currentStatus}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Atualizar status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
