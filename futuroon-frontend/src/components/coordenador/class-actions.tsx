"use client";

import { CheckCircle, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DeleteClassDialog } from "./modal/delete-class";
import { FinalizeClassDialog } from "./modal/finalize-class";

interface ClassActionsCardProps {
  classId: string;
  classCode: string;
  status: ClassStatus;
}

export function ClassActionsCard({
  classId,
  classCode,
  status,
}: ClassActionsCardProps) {
  const canManageClass = status !== "CONCLUIDA" && status !== "CANCELADA";
  const canFinalize = status === "EM_ANDAMENTO";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Ações</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {/* Editar */}
        {canManageClass && (
          <Link href={`/painel/coordenador/turmas/${classId}/editar`}>
            <Button variant="outlinePrimary" className="w-full mb-2">
              <Edit className="h-4 w-4 mr-2" />
              Editar Turma
            </Button>
          </Link>
        )}

        {/* Avaliação */}
        {/* <Button
            variant="accent"
            className="w-full"
            onClick={() => setIsAddAssessmentModalOpen(true)}
          >
            <ClipboardCheck className="h-4 w-4 mr-2" />
            Lançar Avaliação
          </Button> */}

        {/* Finalizar (Condicional) */}
        {canFinalize && (
          <FinalizeClassDialog classId={classId} classCode={classCode}>
            <Button
              variant="accent"
              className="w-full bg-emerald-500 hover:bg-emerald-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Finalizar Turma
            </Button>
          </FinalizeClassDialog>
        )}

        <div className="pt-2">
          <DeleteClassDialog
            classId={classId}
            classCode={classCode}
            redirectTo="/painel/coordenador/turmas"
          >
            <Button variant="destructive" className="w-full">
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir Turma
            </Button>
          </DeleteClassDialog>
        </div>
      </CardContent>
    </Card>
  );
}
