"use client";

import {
  KeyRound,
  Lock,
  MoreHorizontal,
  Pencil,
  Trash,
  Unlock,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  deleteUser,
  resetUserPassword,
  updateUserStatus,
} from "@/data-access/user";
import { UserCreated } from "../modals/coordinator-created";
import { UpdateUserRolesDialog } from "./modals/update-user-roles-dialog";

const ConfirmDialog = dynamic(
  () =>
    import("@/components/ui/confirm-dialog").then((mod) => mod.ConfirmDialog),
  { ssr: false },
);

interface CoordenadoresTableProps {
  coordenadores: Coordinator[];
}

export function CoordenadoresTable({ coordenadores }: CoordenadoresTableProps) {
  const [userToReset, setUserToReset] = useState<User>();
  const [isUserCreated, setIsUserCreated] = useState(false);
  const [user, setUser] = useState<InviteResponse>();
  const [userToDelete, setUserToDelete] = useState<User>();
  const [isDeleting, setIsDeleting] = useState(false);
  const [userToToggle, setUserToToggle] = useState<User>();
  const [isToggling, setIsToggling] = useState(false);
  const [, startTransition] = useTransition();
  const router = useRouter();

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return <Badge variant="success">Ativo</Badge>;
    }
    return <Badge variant="destructive">Inativo</Badge>;
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      ADMIN: "Admin",
      COORDINATOR: "Coordenador",
      INSTRUTOR: "Instrutor",
      HUMAN_RESOURCES: "RH",
      DEVELOPER: "Desenvolvedor",
    };
    return labels[role] || role;
  };

  const renderActions = (coord: Coordinator) => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" title="Mais ações">
          <MoreHorizontal />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" sideOffset={12} className="w-44 p-1">
        <div className="flex flex-col">
          <UpdateUserRolesDialog
            userId={coord.id}
            userName={coord.name}
            currentRoles={coord.roles}
          >
            <Button variant="ghost" className="justify-start w-full px-2 py-1">
              <Pencil className="mr-2" /> Editar papéis
            </Button>
          </UpdateUserRolesDialog>

          <Button
            variant="ghost"
            className="justify-start w-full px-2 py-1"
            onClick={() => setUserToReset(coord)}
          >
            <KeyRound className="mr-2" /> Resetar senha
          </Button>

          <Button
            variant="ghost"
            className="justify-start w-full px-2 py-1 text-destructive"
            onClick={() => setUserToDelete(coord)}
          >
            <Trash className="mr-2" /> Deletar
          </Button>

          <Button
            variant="ghost"
            className="justify-start w-full px-2 py-1"
            onClick={() => setUserToToggle(coord)}
          >
            {coord.isActive ? (
              <>
                <Lock className="mr-2" /> Bloquear usuário
              </>
            ) : (
              <>
                <Unlock className="mr-2" /> Ativar usuário
              </>
            )}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );

  const isResetModalOpen = !!userToReset;

  const handleResetPassword = async (id: string | undefined) => {
    if (!id) return;

    setUserToReset(undefined);

    const result = await resetUserPassword(id);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    setUser(result.data);
    setIsUserCreated(true);
  };

  return (
    <>
      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {coordenadores.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            Nenhum usuário encontrado
          </Card>
        ) : (
          coordenadores.map((coord) => (
            <Card key={coord.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-gray-900 truncate">
                      {coord.name}
                    </span>
                    {getStatusBadge(coord.isActive)}
                  </div>
                  <p className="text-sm text-gray-500 truncate mt-1">
                    {coord.email}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {coord.roles.map((role) => (
                      <Badge key={role} variant="secondary" className="text-xs">
                        {getRoleLabel(role)}
                      </Badge>
                    ))}
                  </div>
                </div>

                {renderActions(coord)}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <Card className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usuário
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Papéis
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {coordenadores.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    Nenhum usuário encontrado
                  </td>
                </tr>
              ) : (
                coordenadores.map((coord) => (
                  <tr key={coord.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">
                          {coord.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {coord.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {coord.roles.map((role) => (
                          <Badge key={role} variant="secondary">
                            {getRoleLabel(role)}
                          </Badge>
                        ))}
                      </div>
                    </td>

                    <td className="px-6 py-4">{renderActions(coord)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Reset Password Confirmation Dialog */}
      {isResetModalOpen && (
        <ConfirmDialog
          isOpen={!!isResetModalOpen}
          onClose={() => setUserToReset(undefined)}
          onConfirm={() => handleResetPassword(userToReset?.id)}
          title="Resetar senha"
          variant="danger"
          confirmText="Resetar"
          description={
            <>
              Tem certeza que deseja resetar a senha do usuário{" "}
              <strong>{userToReset.name}</strong>?{" "}
              <span className="block mt-2 text-red-400 font-medium">
                Esta ação não pode ser desfeita.
              </span>
            </>
          }
        />
      )}

      {userToDelete && (
        <ConfirmDialog
          isOpen={!!userToDelete}
          onClose={() => setUserToDelete(undefined)}
          onConfirm={async () => {
            if (!userToDelete?.id) return;
            setIsDeleting(true);
            const result = await deleteUser(userToDelete.id);
            setIsDeleting(false);
            setUserToDelete(undefined);

            if (!result.success) {
              toast.error(result.message);
              return;
            }

            toast.success("Usuário deletado com sucesso");
            startTransition(() => router.refresh());
          }}
          title="Deletar usuário"
          variant="danger"
          confirmText="Deletar"
          description={
            <>
              Tem certeza que deseja deletar o usuário{" "}
              <strong>{userToDelete.name}</strong>?{" "}
              <span className="block mt-2 text-red-400 font-medium">
                Esta ação não pode ser desfeita.
              </span>
            </>
          }
          isLoading={isDeleting}
        />
      )}

      {userToToggle && (
        <ConfirmDialog
          isOpen={!!userToToggle}
          onClose={() => setUserToToggle(undefined)}
          onConfirm={async () => {
            if (!userToToggle?.id) return;
            setIsToggling(true);

            const result = await updateUserStatus(userToToggle.id);

            setIsToggling(false);
            setUserToToggle(undefined);

            if (!result.success) {
              toast.error(result.message);
              return;
            }

            toast.success(
              userToToggle.isActive ? "Usuário bloqueado" : "Usuário ativado",
            );
            startTransition(() => router.refresh());
          }}
          title={userToToggle.isActive ? "Bloquear usuário" : "Ativar usuário"}
          variant="danger"
          confirmText={userToToggle.isActive ? "Bloquear" : "Ativar"}
          description={
            userToToggle.isActive ? (
              <>
                Tem certeza que deseja bloquear o usuário{" "}
                <strong>{userToToggle.name}</strong>?{" "}
                <span className="block mt-2 text-red-400 font-medium">
                  O usuário não poderá acessar o sistema.
                </span>
              </>
            ) : (
              <>
                Tem certeza que deseja ativar o usuário{" "}
                <strong>{userToToggle.name}</strong>?{" "}
                <span className="block mt-2 text-green-600 font-medium">
                  O usuário poderá acessar o sistema novamente.
                </span>
              </>
            )
          }
          isLoading={isToggling}
        />
      )}

      {isUserCreated && user && (
        <UserCreated
          coordinator={user}
          open={isUserCreated}
          onConfirm={() => {}}
          onOpenChange={setIsUserCreated}
          title="Senha resetada"
          description="Envie as credenciais para que o novo usuário possa acessar o painel. Já no primeiro login, ele criará uma nova senha."
        />
      )}
    </>
  );
}
