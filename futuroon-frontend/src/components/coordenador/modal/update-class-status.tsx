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
import { updateClassStatus } from "@/data-access/class";
import { statusOptions } from "@/lib/helpers/status";

interface UpdateClassStatusDialogProps {
  classId: string;
  classCode: string;
  currentStatus: ClassStatus;
  children: React.ReactNode;
}

export function UpdateClassStatusDialog({
  classId,
  classCode,
  currentStatus,
  children,
}: UpdateClassStatusDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [selectedStatus, setSelectedStatus] =
    useState<ClassStatus>(currentStatus);

  const { refresh } = useRouter();

  const handleUpdate = async () => {
    if (selectedStatus === currentStatus) {
      setIsOpen(false);
      return;
    }

    setIsPending(true);

    const result = await updateClassStatus(classId, selectedStatus);

    if (!result.success) {
      toast.error(result.message);
      setIsPending(false);

      return;
    }

    toast.success("Status da turma atualizado!");
    setIsOpen(false);
    refresh();

    setIsPending(false);
  };

  return (
    <>
      <Slot onClick={() => setIsOpen(true)} className="cursor-pointer">
        {children}
      </Slot>

      <Dialog
        open={isOpen}
        onOpenChange={(val) => !isPending && setIsOpen(val)}
      >
        <DialogContent onClose={() => {}} className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Alterar Status da Turma
            </DialogTitle>
            <DialogDescription>
              Selecione o novo estado para a turma <strong>{classCode}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <FormSelect
                label="Status *"
                placeholder="Selecione"
                onValueChange={(value) => {
                  setSelectedStatus(value as ClassStatus);
                }}
                options={statusOptions}
                defaultValue={currentStatus}
              />
            </div>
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
              onClick={handleUpdate}
              disabled={isPending || selectedStatus === currentStatus}
              variant="accent"
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Atualizar Status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
