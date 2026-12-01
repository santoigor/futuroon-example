import { Plus } from "lucide-react";
import Link from "next/link";
import { CoordenadoresTabs } from "@/components/admin/coordenadores";
import { Button } from "@/components/ui/button";
import { getUsers } from "@/data-access/user";

export default async function Page() {
  const usersData = await getUsers();

  if (!usersData.success) {
    return (
      <div className="p-4 rounded bg-red-100 text-red-700">
        Erro ao carregar usuários: {usersData.message}
      </div>
    );
  }

  const { data: users } = usersData;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Usuários</h1>
          <p className="mt-1 text-gray-600">Gerencie os usuários do sistema</p>
        </div>
        <Link href="/painel/admin/usuarios/novo">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Novo Usuário
          </Button>
        </Link>
      </div>

      <CoordenadoresTabs coordenadores={users} />
    </div>
  );
}
