"use client";

import { Slot } from "@radix-ui/react-slot";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import type React from "react";
import { Suspense, useState } from "react";
import { toast } from "react-toastify";
import { deleteClass } from "@/data-access/class";

const ConfirmDialog = dynamic(
  () =>
    import("@/components/ui/confirm-dialog").then((mod) => mod.ConfirmDialog),
  {
    ssr: false,
  },
);

interface DeleteClassDialogProps {
  classId: string;
  classCode: string;
  redirectTo?: string;
  children: React.ReactNode;
}

export function DeleteClassDialog({
  classId,
  classCode,
  redirectTo,
  children,
}: DeleteClassDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null,
  );
  const { push, refresh } = useRouter();

  const needsConfirmation = confirmationMessage !== null;

  const onClose = () => {
    if (isPending) return;

    setIsOpen(false);
    setConfirmationMessage(null);
  };

  const onDelete = async () => {
    setIsPending(true);

    try {
      const result = await deleteClass(classId, needsConfirmation);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      if (!result.data.deleted) {
        setConfirmationMessage(result.data.confirmationMessage);
        return;
      }

      toast.success("Turma excluída com sucesso!");
      setIsOpen(false);
      setConfirmationMessage(null);

      if (redirectTo) {
        push(redirectTo);
        return;
      }

      refresh();
    } finally {
      setIsPending(false);
    }
  };

  return (
    <>
      <Slot className="cursor-pointer" onClick={() => setIsOpen(true)}>
        {children}
      </Slot>

      {isOpen && (
        <Suspense fallback={null}>
          <ConfirmDialog
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onDelete}
            title={
              needsConfirmation ? "Registros serão apagados" : "Excluir Turma"
            }
            variant="danger"
            isLoading={isPending}
            confirmText={
              needsConfirmation ? "Excluir Permanentemente" : "Excluir Turma"
            }
            description={
              needsConfirmation ? (
                <>
                  <span className="block">
                    A turma{" "}
                    <strong className="text-foreground">{classCode}</strong> não
                    está vazia.
                  </span>
                  <span className="block mt-2 text-destructive font-medium">
                    {confirmationMessage}
                  </span>
                  <span className="block mt-2">
                    Esta ação não pode ser desfeita.
                  </span>
                </>
              ) : (
                <>
                  <span className="block">
                    Tem certeza que deseja excluir a turma{" "}
                    <strong className="text-foreground">{classCode}</strong>? Os
                    alunos matriculados serão desvinculados.
                  </span>
                  <span className="block mt-2">
                    Esta ação não pode ser desfeita.
                  </span>
                </>
              )
            }
          />
        </Suspense>
      )}
    </>
  );
}
