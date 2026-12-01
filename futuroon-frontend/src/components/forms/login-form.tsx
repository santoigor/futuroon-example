"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { healthCheck, login } from "@/data-access/auth";
import { type LoginInput, loginSchema } from "@/lib/validations/auth";

export function LoginForm() {
  const router = useRouter();

  useEffect(() => {
    healthCheck();
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const clearRootError = () => {
    if (errors.root) {
      clearErrors("root");
    }
  };

  const onSubmit = async (data: LoginInput) => {
    const result = await login(data);

    if (!result.success) {
      setError("root", { message: result.message });
      return;
    }

    if (result.data) router.push("/painel");
  };

  return (
    <>
      {errors.root && (
        <p
          className="text-xs text-center text-destructive"
          data-testid="login-error"
        >
          {errors.root.message}
        </p>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        data-testid="login-form"
      >
        <FormField
          label="E-mail"
          type="email"
          placeholder="seu@email.com"
          error={errors.email?.message}
          hasError={!!errors.root}
          data-testid="login-email"
          {...register("email", { onChange: clearRootError })}
        />

        <PasswordField
          label="Senha"
          placeholder="••••••••"
          error={errors.password?.message}
          hasError={!!errors.root}
          data-testid="login-password"
          {...register("password", { onChange: clearRootError })}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting}
          data-testid="login-submit"
        >
          {isSubmitting ? "Entrando..." : "Entrar"}
        </Button>
      </form>
    </>
  );
}
