"use client";

import { Calendar, GraduationCap, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { FormSelect } from "@/components/ui/form-select";
import { formatDate } from "@/lib/helpers/format-date";
import { getWeekDay } from "@/lib/helpers/get-week-day";

interface LinkClassProps {
  classes: SchoolClass[];
  classId?: string;
  onClassChange: (turmaId: string | undefined) => void;
}

export function LinkClass({ classes, classId, onClassChange }: LinkClassProps) {
  const availableClasses = classes.filter(
    (t) => t.status === "EM_ANDAMENTO" || t.status === "PLANEJADA",
  );

  const selectedClass = classes.find((t) => t.id === classId);

  const classesOptions = availableClasses.map((schoolClass) => ({
    id: schoolClass.id,
    label: schoolClass.code,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Vincular à Turma (Opcional)</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Vincule o aluno diretamente a uma turma disponível ou deixe-o como
          matriculado
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Se você não vincular o aluno agora, ele ficará como
          &quot;matriculado&quot; na lista geral e poderá ser vinculado a uma
          turma posteriormente.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        <div className="space-y-2">
          <FormSelect
            label="Selecionar Turma"
            placeholder="Nenhuma turma (deixar como matriculado)"
            value={classId || "nenhuma"}
            onValueChange={(value) =>
              onClassChange(value === "nenhuma" ? undefined : value)
            }
            options={classesOptions}
          />
        </div>

        {/* Informações da Turma Selecionada */}
        {selectedClass && (
          <div className="border rounded-lg p-4 bg-accent/5 space-y-3">
            <h4 className="font-semibold text-sm flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary" />
              Detalhes da Turma
            </h4>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Código:</span>
                <span className="font-medium">{selectedClass.code}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Ementa:</span>
                <span className="font-medium">{selectedClass.syllabusId}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status:</span>
                <Badge
                  variant={
                    selectedClass.status === "EM_ANDAMENTO"
                      ? "default"
                      : "outline"
                  }
                >
                  {selectedClass.status === "EM_ANDAMENTO"
                    ? "Em Andamento"
                    : "Planejada"}
                </Badge>
              </div>
              {/* 
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  Vagas:
                </span>
                <span className="font-medium">
                  {selectedClass.vagasOcupadas} / {selectedClass.vagasTotal}
                </span>
              </div> */}

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Período:
                </span>
                <span className="font-medium text-xs">
                  {formatDate(selectedClass.startDate)} a
                  {formatDate(selectedClass.endDate)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Horário:</span>
                <span className="font-medium">
                  {selectedClass.startTime} - {selectedClass.endTime}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Dias:</span>
                <span className="font-medium text-xs">
                  {selectedClass.daysOfWeek
                    .map((day) => {
                      return getWeekDay(day);
                    })
                    .join(", ")}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Lista de Turmas Disponíveis */}
        {!selectedClass && availableClasses.length > 0 && (
          <div className="border rounded-lg p-4 space-y-3">
            <h4 className="font-semibold text-sm text-muted-foreground">
              Turmas Disponíveis ({availableClasses.length})
            </h4>
            <div className="space-y-2">
              {availableClasses.slice(0, 3).map((turma) => {
                return (
                  <div
                    key={turma.id}
                    className="flex items-center justify-between p-2 bg-muted/30 rounded text-xs"
                  >
                    <div>
                      <p className="font-medium">{turma.code}</p>
                      <p className="text-muted-foreground">
                        {turma.syllabusId}
                      </p>
                    </div>
                    {/* <Badge variant="outline" className="text-xs">
                      {} vagas
                    </Badge> */}
                  </div>
                );
              })}
              {availableClasses.length > 3 && (
                <p className="text-xs text-muted-foreground text-center">
                  + {availableClasses.length - 3} turmas
                </p>
              )}
            </div>
          </div>
        )}

        {availableClasses.length === 0 && (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Não há turmas disponíveis no momento. O aluno será cadastrado como
              matriculado.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}
