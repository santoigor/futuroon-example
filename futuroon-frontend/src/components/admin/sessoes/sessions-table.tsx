"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { terminateAuthSession } from "@/data-access/auth-session";

const ConfirmDialog = dynamic(
  () =>
    import("@/components/ui/confirm-dialog").then((mod) => mod.ConfirmDialog),
  { ssr: false },
);

interface SessionsTableProps {
  sessions: SessionItemDto[];
}

export function SessionsTable({ sessions }: SessionsTableProps) {
  const router = useRouter();
  const [sessionToTerminate, setSessionToTerminate] =
    useState<SessionItemDto>();
  const [isTerminating, setIsTerminating] = useState(false);

  const isDialogOpen = !!sessionToTerminate;

  const handleTerminateSession = async () => {
    if (!sessionToTerminate || !sessionToTerminate.canTerminate) return;

    try {
      setIsTerminating(true);

      const result = await terminateAuthSession(sessionToTerminate.id);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success("Sessao encerrada com sucesso.");
      setSessionToTerminate(undefined);
      router.refresh();
    } finally {
      setIsTerminating(false);
    }
  };

  if (sessions.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <h3 className="text-lg font-medium mb-2">Nenhuma sessao ativa</h3>
          <p className="text-sm text-muted-foreground">
            Nao ha sessoes de usuarios para exibir no momento.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Endereco IP</TableHead>
                <TableHead>Dispositivo</TableHead>
                <TableHead>Navegador</TableHead>
                <TableHead>Indicadores</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {sessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell className="font-medium">
                    {session.userName || "-"}
                  </TableCell>
                  <TableCell className="font-mono text-xs sm:text-sm">
                    {session.ipAddress}
                  </TableCell>
                  <TableCell>{session.device}</TableCell>
                  <TableCell>{session.browser}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {session.isCurrent && (
                        <Badge variant="success">Sessao atual</Badge>
                      )}
                      {session.isOldest && (
                        <Badge variant="accent">Sessao mais antiga</Badge>
                      )}
                      {!session.isCurrent && !session.isOldest && (
                        <Badge variant="secondary">Ativa</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={!session.canTerminate}
                      onClick={() => setSessionToTerminate(session)}
                    >
                      Encerrar sessao
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {isDialogOpen && sessionToTerminate && (
        <ConfirmDialog
          isOpen={isDialogOpen}
          onClose={() => {
            if (!isTerminating) {
              setSessionToTerminate(undefined);
            }
          }}
          onConfirm={handleTerminateSession}
          title="Encerrar sessao"
          description={`Tem certeza que deseja encerrar a sessao ${sessionToTerminate.id}?`}
          confirmText="Encerrar"
          cancelText="Cancelar"
          variant="danger"
          isLoading={isTerminating}
        />
      )}
    </>
  );
}
