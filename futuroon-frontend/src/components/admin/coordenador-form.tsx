"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Label } from "@/components/ui/label";
import { createUser } from "@/data-access/user";
import { ROLE_LABELS } from "@/lib/constants/role-labels";
import { type UserFormData, userSchema } from "@/lib/validations/user";
import { UserCreated } from "./modals/coordinator-created";

interface CoordenatorFormProps {
  defaultValues?: Partial<UserFormData>;
  rolesOptions: RoleOption[];
  isLoadingRoles?: boolean;
}

export function CoordenatorForm({
  defaultValues,
  rolesOptions,
  isLoadingRoles = false,
}: CoordenatorFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: defaultValues || {
      name: "",
      email: "",
      roles: [],
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const [isUserCreated, setIsUserCreated] = useState(false);
  const [user, setUser] = useState<InviteResponse>();

  const onSubmit = async (data: UserFormData) => {
    const result = await createUser(data);

    if (!result.success) {
      setError("root", { message: result.message });
      return;
    }

    setUser(result.data);
    setIsUserCreated(true);
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          label="Nome Completo *"
          placeholder="Ex: João da Silva"
          error={errors.name?.message}
          {...register("name")}
        />

        <FormField
          label="E-mail *"
          type="email"
          placeholder="Ex: joao@escola.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="space-y-3">
          <Label className="text-sm font-medium mb-2">Papéis *</Label>
          {isLoadingRoles ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Carregando papéis...
            </div>
          ) : (
            <Controller
              name="roles"
              control={control}
              render={({ field }) => (
                <div className="space-y-2">
                  {rolesOptions.map((option) => (
                    <div key={option.value} className="flex items-start gap-2">
                      <Checkbox
                        id={option.value}
                        checked={field.value?.includes(option.value)}
                        onCheckedChange={(checked) => {
                          const currentValues = field.value || [];
                          if (checked) {
                            field.onChange([...currentValues, option.value]);
                          } else {
                            field.onChange(
                              currentValues.filter((v) => v !== option.value),
                            );
                          }
                        }}
                        className="mt-1"
                      />
                      <Label
                        htmlFor={option.value}
                        className="font-normal cursor-pointer flex flex-col"
                      >
                        <span className="font-semibold">
                          {ROLE_LABELS[option.module] || option.module}
                        </span>
                        <span className="text-xs text-muted-foreground font-normal">
                          {option.label}
                        </span>
                      </Label>
                    </div>
                  ))}
                </div>
              )}
            />
          )}
          {errors.roles && (
            <p className="text-xs text-destructive">{errors.roles.message}</p>
          )}
        </div>

        {errors.root && (
          <p className="text-xs text-destructive">{errors.root.message}</p>
        )}

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Salvar Usuário
            </>
          )}
        </Button>
      </form>

      {isUserCreated && user && (
        <UserCreated
          coordinator={user}
          open={isUserCreated}
          onConfirm={() => {}}
          onOpenChange={setIsUserCreated}
          title="Usuário criado"
          description="Envie as credenciais para que o novo usuário possa acessar o painel. Já no primeiro login, ele criará uma nova senha."
        />
      )}
    </>
  );
}
