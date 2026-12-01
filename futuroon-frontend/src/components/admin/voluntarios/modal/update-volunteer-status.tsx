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
import { updateVolunteerStatus } from "@/data-access/volunteer";

interface UpdateVolunteerStatusDialogProps {
  volunteerId: string;
  volunteerName: string;
  currentStatus: VolunteerListStatus;
  children: React.ReactNode;
}

const volunteerStatusOptions: Options[] = [
  { id: "NOVO", label: "Novo" },
  { id: "CONTATADO", label: "Contatado" },
  { id: "ATIVO", label: "Ativo" },
];

export function UpdateVolunteerStatusDialog({
  volunteerId,
  volunteerName,
  currentStatus,
  children,
}: UpdateVolunteerStatusDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [selectedStatus, setSelectedStatus] =
    useState<VolunteerListStatus>(currentStatus);

  const { refresh } = useRouter();

  const handleUpdate = async () => {
    if (selectedStatus === currentStatus) {
      setIsOpen(false);
      return;
    }

    setIsPending(true);

    const result = await updateVolunteerStatus(volunteerId, selectedStatus);

    if (!result.success) {
      toast.error(result.message);
      setIsPending(false);
      return;
    }

    toast.success("Status do voluntário atualizado!");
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
            <DialogTitle>Alterar Status do Voluntário</DialogTitle>
            <DialogDescription>
              Selecione o novo status para <strong>{volunteerName}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <FormSelect
              label="Status *"
              placeholder="Selecione"
              onValueChange={(value) => {
                setSelectedStatus(value as VolunteerListStatus);
              }}
              options={volunteerStatusOptions}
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
              Atualizar Status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
