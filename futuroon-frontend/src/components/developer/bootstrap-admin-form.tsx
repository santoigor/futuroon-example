"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { UserCreated } from "@/components/admin/modals/coordinator-created";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { bootstrapDeveloperAdmin } from "@/data-access/developer";
import {
  type BootstrapAdminFormData,
  bootstrapAdminSchema,
} from "@/lib/validations/developer";

export function BootstrapAdminForm() {
  const [isAdminCreated, setIsAdminCreated] = useState(false);
  const [admin, setAdmin] = useState<DeveloperBootstrapAdminResponseDto>();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setError,
  } = useForm<BootstrapAdminFormData>({
    resolver: zodResolver(bootstrapAdminSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const onSubmit = async (data: BootstrapAdminFormData) => {
    const result = await bootstrapDeveloperAdmin(data);

    if (!result.success) {
      setError("root", {
        type: "server",
        message: result.message,
      });
      toast.error(result.message);
      return;
    }

    setAdmin(result.data);
    setIsAdminCreated(true);
    toast.success(result.data.message || "Administrador criado com sucesso.");
    reset();
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Criação de Admin</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {errors.root?.message && (
              <div className="rounded-md bg-red-100 p-3 text-sm text-red-700">
                {errors.root.message}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                placeholder="Administrador Principal"
                {...register("name")}
              />
              {errors.name?.message && (
                <p className="text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@sistema.com"
                {...register("email")}
              />
              {errors.email?.message && (
                <p className="text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Criando admin...
                </>
              ) : (
                "Criar administrador"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isAdminCreated && admin && (
        <UserCreated
          coordinator={admin}
          open={isAdminCreated}
          onConfirm={() => {}}
          onOpenChange={setIsAdminCreated}
          title="Administrador criado"
          description="Guarde as credenciais abaixo: a senha temporária não será exibida novamente. No primeiro login o administrador criará uma nova senha."
        />
      )}
    </>
  );
}
