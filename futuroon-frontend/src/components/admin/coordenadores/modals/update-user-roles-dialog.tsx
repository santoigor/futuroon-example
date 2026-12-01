"use client";

import { Slot } from "@radix-ui/react-slot";
import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getPermissions } from "@/data-access/permissions";
import { updateUserRoles } from "@/data-access/user";
import { ROLE_LABELS } from "@/lib/constants/role-labels";
import { type Role, RoleEnum } from "@/lib/validations/user";

interface UpdateUserRolesDialogProps {
  userId: string;
  userName: string;
  currentRoles: Role[];
  children: React.ReactNode;
}

const editableRoles = RoleEnum.options as Role[];

function normalizeRoles(roles: Role[]) {
  return [...new Set(roles)].sort();
}

function areRolesEqual(left: Role[], right: Role[]) {
  const normalizedLeft = normalizeRoles(left);
  const normalizedRight = normalizeRoles(right);

  if (normalizedLeft.length !== normalizedRight.length) {
    return false;
  }

  return normalizedLeft.every((role, index) => role === normalizedRight[index]);
}

export function UpdateUserRolesDialog({
  userId,
  userName,
  currentRoles,
  children,
}: UpdateUserRolesDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [isLoadingRoleDescriptions, setIsLoadingRoleDescriptions] =
    useState(false);
  const [roleDescriptions, setRoleDescriptions] = useState<
    Record<string, string>
  >({});
  const [selectedRoles, setSelectedRoles] = useState<Role[]>(currentRoles);
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) {
      setSelectedRoles(currentRoles);
    }
  }, [currentRoles, isOpen]);

  useEffect(() => {
    let isMounted = true;

    const loadRoleDescriptions = async () => {
      setIsLoadingRoleDescriptions(true);

      const result = await getPermissions();

      if (!isMounted) {
        return;
      }

      if (result.success) {
        const descriptions = result.data.reduce<Record<string, string>>(
          (accumulator, permission) => {
            accumulator[permission.module] = permission.description;
            return accumulator;
          },
          {},
        );

        setRoleDescriptions(descriptions);
      }

      setIsLoadingRoleDescriptions(false);
    };

    void loadRoleDescriptions();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggleRole = (role: Role, checked: boolean) => {
    setSelectedRoles((currentValue) => {
      if (checked) {
        return currentValue.includes(role)
          ? currentValue
          : [...currentValue, role];
      }

      return currentValue.filter((item) => item !== role);
    });
  };

  const handleUpdate = async () => {
    if (selectedRoles.length === 0) {
      toast.error("Selecione pelo menos um papel");
      return;
    }

    if (areRolesEqual(selectedRoles, currentRoles)) {
      setIsOpen(false);
      return;
    }

    setIsPending(true);

    const result = await updateUserRoles(userId, selectedRoles);

    if (!result.success) {
      toast.error(result.message);
      setIsPending(false);
      return;
    }

    toast.success("Papéis do usuário atualizados!");
    setIsOpen(false);
    setIsPending(false);
    router.refresh();
  };

  return (
    <>
      <Slot
        onClick={() => {
          setSelectedRoles(currentRoles);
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
        <DialogContent onClose={() => {}} className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar papéis do usuário</DialogTitle>
            <DialogDescription>
              Atualize os papéis de <strong>{userName}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <p className="text-sm font-medium">Papéis atuais</p>
              <div className="flex flex-wrap gap-2">
                {currentRoles.map((role) => (
                  <Badge key={role} variant="secondary">
                    {ROLE_LABELS[role] || role}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium">Papéis disponíveis *</p>
              {isLoadingRoleDescriptions && (
                <p className="text-xs text-muted-foreground">
                  Carregando descrição dos papéis...
                </p>
              )}
              <div className="space-y-2 rounded-md border p-4">
                {editableRoles.map((role) => {
                  const checkboxId = `${userId}-${role}`;

                  return (
                    <label
                      key={role}
                      htmlFor={checkboxId}
                      className="flex cursor-pointer items-start gap-3"
                    >
                      <Checkbox
                        id={checkboxId}
                        checked={selectedRoles.includes(role)}
                        onCheckedChange={(checked) => {
                          handleToggleRole(role, checked === true);
                        }}
                        disabled={isPending}
                        className="mt-1"
                      />
                      <span className="flex flex-col">
                        <span className="font-medium">
                          {ROLE_LABELS[role] || role}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {roleDescriptions[role] || role}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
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
              disabled={isPending || areRolesEqual(selectedRoles, currentRoles)}
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Salvar papéis
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
