import { CoordenatorForm } from "@/components/admin/coordenador-form";
import { BackButton } from "@/components/ui/back-button";
import { Card } from "@/components/ui/card";
import { getPermissions } from "@/data-access/permissions";
import type { Role } from "@/lib/validations/user";

export default async function Page() {
  const result = await getPermissions();

  let rolesOptions: RoleOption[] = [];

  if (result.success) {
    rolesOptions = result.data.map((permission) => ({
      value: permission.module as Role,
      label: permission.description,
      module: permission.module,
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex space-x-4">
        <BackButton />
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Novo Usuário</h1>
          <p className="mt-1 text-gray-600">
            Cadastre um novo usuário no sistema
          </p>
        </div>
      </div>

      <Card className="p-6">
        <CoordenatorForm rolesOptions={rolesOptions} isLoadingRoles={false} />
      </Card>
    </div>
  );
}
