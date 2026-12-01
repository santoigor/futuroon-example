"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PasswordField } from "@/components/ui/password-field";
import { redefinePassword } from "@/data-access/auth";
import { deleteCookie } from "@/data-access/session";
import {
  type ResetPasswordFormData,
  resetPasswordSchema,
} from "@/lib/validations/reset-password";

export default function Page() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { push } = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      novaSenha: "",
      confirmarSenha: "",
    },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    setIsSubmitting(true);
    setSuccessMessage(null);

    const result = await redefinePassword({ newPassword: data.novaSenha });

    if (!result.success) {
      setError("root", {
        type: "manual",
        message: result.message || "Erro ao redefinir senha",
      });
      setIsSubmitting(false);
      return;
    }

    await deleteCookie("must_change_password");
    reset();
    setIsSubmitting(false);

    push("/painel/coordenador/turmas/nova");
  };

  return (
    <Dialog open>
      <DialogContent
        className="sm:max-w-md"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        hideCloseButton
      >
        <DialogHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <KeyRound className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center">Redefinir Senha</DialogTitle>
          <DialogDescription className="text-center">
            Digite sua nova senha abaixo. Certifique-se de escolher uma senha
            segura.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {errors.root && (
            <div
              className="rounded-md bg-destructive/10 p-3 text-sm text-destructive"
              data-testid="reset-password-error"
            >
              {errors.root.message}
            </div>
          )}

          {successMessage && (
            <div className="rounded-md bg-green-500/10 p-3 text-sm text-green-600">
              {successMessage}
            </div>
          )}

          <PasswordField
            label="Nova Senha"
            placeholder="Digite sua nova senha"
            error={errors.novaSenha?.message}
            data-testid="reset-password-new"
            {...register("novaSenha")}
          />

          <PasswordField
            label="Confirmar Senha"
            placeholder="Confirme sua nova senha"
            error={errors.confirmarSenha?.message}
            data-testid="reset-password-confirm"
            {...register("confirmarSenha")}
          />

          <DialogFooter className="pt-4">
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting}
              data-testid="reset-password-submit"
            >
              {isSubmitting ? "Redefinindo..." : "Redefinir Senha"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
