"use client";

import { Slot } from "@radix-ui/react-slot";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import type React from "react";
import { Suspense, useState } from "react";
import { toast } from "react-toastify";
import { updateClassStatus } from "@/data-access/class";

const ConfirmDialog = dynamic(
  () =>
    import("@/components/ui/confirm-dialog").then((mod) => mod.ConfirmDialog),
  {
    ssr: false,
  },
);

interface FinalizeClassDialogProps {
  classId: string;
  classCode: string;
  children: React.ReactNode;
}

export function FinalizeClassDialog({
  classId,
  classCode,
  children,
}: FinalizeClassDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const { refresh } = useRouter();

  const onFinalize = async () => {
    setIsPending(true);

    const result = await updateClassStatus(classId, "CONCLUIDA");

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success("Turma finalizada com sucesso!");
    setIsOpen(false);
    refresh();

    setIsPending(false);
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
            onClose={() => !isPending && setIsOpen(false)}
            onConfirm={onFinalize}
            title="Finalizar Turma"
            variant="success"
            isLoading={isPending}
            confirmText="Finalizar Turma"
            description={
              <>
                Tem certeza que deseja finalizar a turma{" "}
                <strong className="text-foreground">{classCode}</strong>? Após
                finalizada, ela não poderá mais ser editada.
              </>
            }
          />
        </Suspense>
      )}
    </>
  );
}
