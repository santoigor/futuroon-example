"use client";

import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import ClipboardButton from "@/components/ui/clipboard-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface UserCreatedProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title: string;
  description: string;
  alertMessage?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "destructive" | "warning" | "default";
  icon?: LucideIcon;
  loading?: boolean;
  coordinator: InviteResponse;
}

export function UserCreated({
  open,
  onOpenChange,
  title,
  description,
  cancelText = "Fechar",
  loading = false,
  coordinator,
}: UserCreatedProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {coordinator.email && (
          <div className="space-y-2">
            <Label>Email</Label>
            <div className="flex items-center gap-2">
              <p className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm">
                {coordinator.email}
              </p>

              <ClipboardButton
                linkPath={coordinator.email}
                aria-label="Copiar email do usuário"
                title="Copiar email do usuário"
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label>Senha temporária</Label>
          <div className="flex items-center gap-2">
            <p className="flex-1 h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm">
              {coordinator.temporaryPassword}
            </p>

            <ClipboardButton
              linkPath={coordinator.temporaryPassword || ""}
              aria-label="Copiar senha temporária"
              title="Copiar senha temporária"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {cancelText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
