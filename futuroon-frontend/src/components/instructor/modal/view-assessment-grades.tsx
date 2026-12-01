"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAssessmentGrades } from "@/data-access/instructors";

interface ViewAssessmentGradesModalProps {
  assessmentId: string;
  assessmentTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewAssessmentGradesModal({
  assessmentId,
  assessmentTitle,
  open,
  onOpenChange,
}: ViewAssessmentGradesModalProps) {
  const [grades, setGrades] = useState<AssessmentGrade[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    async function fetchGrades() {
      setIsLoading(true);
      try {
        const result = await getAssessmentGrades(assessmentId);
        if (result.success) {
          setGrades(result.data);
        }
      } catch (error) {
        console.error("Failed to fetch grades:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchGrades();
  }, [assessmentId, open]);

  const averageScore =
    grades.length > 0
      ? (grades.reduce((sum, g) => sum + g.score, 0) / grades.length).toFixed(1)
      : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Notas da Avaliação: {assessmentTitle}</DialogTitle>
          <DialogDescription>
            {grades.length} aluno(s) | Média:{" "}
            <span className="font-semibold text-foreground">
              {averageScore}
            </span>
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Carregando notas...</p>
          </div>
        ) : grades.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Nenhuma nota lançada para esta avaliação.
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-left">Nome do Aluno</TableHead>
                  <TableHead className="text-center w-24">Nota</TableHead>
                  <TableHead className="text-left">Feedback</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {grades.map((grade) => (
                  <TableRow key={grade.id}>
                    <TableCell className="font-medium">
                      {grade.studentName || grade.name}
                    </TableCell>
                    <TableCell className="text-center font-semibold text-primary">
                      {grade.score}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {grade.feedback || "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
