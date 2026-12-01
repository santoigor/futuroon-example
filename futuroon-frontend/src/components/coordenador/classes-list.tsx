"use client";

import {
  Calendar,
  CheckCircle,
  Edit,
  Eye,
  GraduationCap,
  RefreshCcw,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/helpers/format-date";
import { statusColors, statusLabels } from "@/lib/helpers/status";
import { DeleteClassDialog } from "./modal/delete-class";
import { FinalizeClassDialog } from "./modal/finalize-class";
import { UpdateClassStatusDialog } from "./modal/update-class-status";
import { Pagination } from "./pagination";

type ClassesListProps = {
  meta: PaginationMeta;
  classes: SchoolClass[];
};

export function ClassesList({ classes, meta }: ClassesListProps) {
  if (classes.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <GraduationCap className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              Nenhuma turma encontrada
            </h3>

            {/* {!searchTerm && statusFilter === 'all' && (
                  <Link href="/painel/coordenador/turmas/nova">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Cadastrar Primeira Turma
                    </Button>
                  </Link>
                )} */}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Turmas List */}
      <div className="space-y-4">
        {classes.map((schoolClass) => (
          <Card
            key={schoolClass.id}
            className="hover:shadow-md transition-shadow"
          >
            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Header with Title, Status and Actions */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <GraduationCap className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold text-lg">
                          {schoolClass.code}
                        </h3>
                        <Badge variant={statusColors[schoolClass.status]}>
                          {statusLabels[schoolClass.status]}
                        </Badge>
                        {schoolClass.courseTagName && (
                          <Badge variant="outlinePrimary">
                            {schoolClass.courseTagName}
                          </Badge>
                        )}
                      </div>
                      {/* <p className="text-muted-foreground">
                          {schoolClass.ementa}
                        </p> */}
                    </div>
                  </div>

                  {/* Actions - Horizontal */}
                  <div className="flex items-center gap-1">
                    <Link href={`/painel/coordenador/turmas/${schoolClass.id}`}>
                      <Button variant="ghost" size="icon" title="Detalhes">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    {schoolClass.status !== "CONCLUIDA" &&
                      schoolClass.status !== "CANCELADA" && (
                        <>
                          <Link
                            href={`/painel/coordenador/turmas/${schoolClass.id}/editar`}
                          >
                            <Button variant="ghost" size="icon" title="Editar">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>

                          {schoolClass.status === "EM_ANDAMENTO" && (
                            <FinalizeClassDialog
                              classId={schoolClass.id}
                              classCode={schoolClass.code}
                            >
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-green-600 hover:text-green-600 hover:bg-green-50"
                                title="Finalizar"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            </FinalizeClassDialog>
                          )}

                          <UpdateClassStatusDialog
                            classId={schoolClass.id}
                            classCode={schoolClass.code}
                            currentStatus={schoolClass.status}
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {}}
                              title="Mudar status"
                            >
                              <RefreshCcw className="h-4 w-4" />
                            </Button>
                          </UpdateClassStatusDialog>
                        </>
                      )}

                    <DeleteClassDialog
                      classId={schoolClass.id}
                      classCode={schoolClass.code}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        title="Excluir"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </DeleteClassDialog>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{schoolClass.capacity} alunos</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {formatDate(schoolClass.startDate)} a{" "}
                      {formatDate(schoolClass.endDate)}
                    </span>
                  </div>
                  {/* <div className="flex items-center gap-2 text-muted-foreground">
                      <GraduationCap className="h-4 w-4" />
                      <span>{schoolClass.instrutor}</span> 
                    </div> */}
                </div>

                {/* Additional Info */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Horário: {schoolClass.startTime}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Pagination */}
        <Pagination {...meta} />
      </div>
    </>
  );
}
