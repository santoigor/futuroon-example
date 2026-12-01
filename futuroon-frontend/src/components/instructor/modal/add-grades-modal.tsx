"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { submitGrades } from "@/data-access/instructors";

interface AddGradesModalProps {
  classId: string;
  assessments?: Assessment[];
  students?: InstructorClassStudent[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRequestCreateAssessment?: () => void;
}

interface GradeInput {
  enrollmentId: string;
  score: string;
  feedback: string;
}

type Stage = "select_assessment" | "enter_grades";

export function AddGradesModal({
  classId,
  assessments = [],
  students = [],
  open,
  onOpenChange,
  onRequestCreateAssessment,
}: AddGradesModalProps) {
  const [stage, setStage] = useState<Stage>("select_assessment");
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>("");
  const [grades, setGrades] = useState<Map<string, GradeInput>>(new Map());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAssessment = assessments.find(
    (a) => a.id === selectedAssessmentId,
  );

  const handleSelectAssessment = () => {
    if (!selectedAssessmentId) {
      toast.error("Selecione uma avaliação");
      return;
    }

    // Initialize grades for all students
    const initialGrades = new Map<string, GradeInput>();
    students.forEach((student) => {
      initialGrades.set(student.enrollmentId, {
        enrollmentId: student.enrollmentId,
        score: "",
        feedback: "",
      });
    });
    setGrades(initialGrades);
    setStage("enter_grades");
  };

  const handleGradeChange = (
    enrollmentId: string,
    field: "score" | "feedback",
    value: string,
  ) => {
    const current = grades.get(enrollmentId) || {
      enrollmentId,
      score: "",
      feedback: "",
    };
    current[field] = value;
    setGrades(new Map(grades).set(enrollmentId, current));
  };

  const handleSubmitGrades = async () => {
    // Validate grades
    const gradesArray = Array.from(grades.values());
    const emptyScores = gradesArray.filter((g) => g.score === "");

    if (emptyScores.length > 0) {
      toast.error("Todas as notas devem ser preenchidas");
      return;
    }

    const invalidScores = gradesArray.filter((g) => {
      const score = parseFloat(g.score);
      return Number.isNaN(score) || score < 0 || score > 100;
    });

    if (invalidScores.length > 0) {
      toast.error("Todas as notas devem estar entre 0 e 100");
      return;
    }

    setIsSubmitting(true);

    try {
      const gradesPayload = gradesArray.map((g) => ({
        enrollmentId: g.enrollmentId,
        score: parseFloat(g.score),
        feedback: g.feedback || undefined,
      }));

      const result = await submitGrades(
        classId,
        selectedAssessmentId,
        gradesPayload,
      );

      if (result.success) {
        toast.success("Notas lançadas com sucesso!");
        handleClose();
      } else {
        toast.error(result.message || "Erro ao lançar notas");
      }
    } catch (error) {
      toast.error("Erro inesperado ao lançar notas");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStage("select_assessment");
    setSelectedAssessmentId("");
    setGrades(new Map());
    onOpenChange(false);
  };

  const handleBackToAssessmentSelection = () => {
    setStage("select_assessment");
    setGrades(new Map());
  };

  const assessmentTitle = selectedAssessment?.title || "Avaliação";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        {assessments.length === 0 && (
          <>
            <DialogHeader>
              <DialogTitle>Lançar Notas</DialogTitle>
              <DialogDescription>
                Esta turma ainda não possui avaliações cadastradas.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>
                Fechar
              </Button>
              <Button
                onClick={() => {
                  onRequestCreateAssessment?.();
                }}
              >
                Cadastrar Avaliação
              </Button>
            </DialogFooter>
          </>
        )}

        {assessments.length > 0 && students.length === 0 && (
          <>
            <DialogHeader>
              <DialogTitle>Lançar Notas</DialogTitle>
              <DialogDescription>
                Esta turma não possui alunos matriculados para receber nota.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>
                Fechar
              </Button>
            </DialogFooter>
          </>
        )}

        {assessments.length > 0 &&
          students.length > 0 &&
          stage === "select_assessment" && (
            <>
              <DialogHeader>
                <DialogTitle>Lançar Notas</DialogTitle>
                <DialogDescription>
                  Selecione a avaliação para lançar as notas dos alunos
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="assessment-select">Avaliação:</Label>
                  <Select
                    value={selectedAssessmentId}
                    onValueChange={setSelectedAssessmentId}
                  >
                    <SelectTrigger id="assessment-select">
                      <SelectValue placeholder="Selecione uma avaliação" />
                    </SelectTrigger>
                    <SelectContent>
                      {assessments.map((assessment) => (
                        <SelectItem key={assessment.id} value={assessment.id}>
                          {assessment.title} ({assessment.type}) -{" "}
                          {new Date(assessment.date).toLocaleDateString(
                            "pt-BR",
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={handleClose}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleSelectAssessment}
                  disabled={!selectedAssessmentId}
                >
                  Próximo
                </Button>
              </DialogFooter>
            </>
          )}

        {assessments.length > 0 &&
          students.length > 0 &&
          stage === "enter_grades" && (
            <>
              <DialogHeader>
                <DialogTitle>Lançar Notas - {assessmentTitle}</DialogTitle>
                <DialogDescription>
                  Insira as notas dos alunos (0-100)
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                          Aluno
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-muted-foreground w-24">
                          Nota
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                          Feedback
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from(grades.values()).map((grade) => {
                        const student = students.find(
                          (s) => s.enrollmentId === grade.enrollmentId,
                        );
                        return (
                          <tr
                            key={grade.enrollmentId}
                            className="border-b last:border-0 hover:bg-muted/50"
                          >
                            <td className="py-3 px-2">
                              {student?.studentName}
                            </td>
                            <td className="py-3 px-2">
                              <Input
                                type="number"
                                min="0"
                                max="100"
                                step="0.5"
                                value={grade.score}
                                onChange={(e) =>
                                  handleGradeChange(
                                    grade.enrollmentId,
                                    "score",
                                    e.target.value,
                                  )
                                }
                                placeholder="0-100"
                                className="w-20"
                              />
                            </td>
                            <td className="py-3 px-2">
                              <Textarea
                                value={grade.feedback}
                                onChange={(e) =>
                                  handleGradeChange(
                                    grade.enrollmentId,
                                    "feedback",
                                    e.target.value,
                                  )
                                }
                                placeholder="Feedback (opcional)"
                                className="min-h-8 text-sm"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={handleBackToAssessmentSelection}
                >
                  Voltar
                </Button>
                <Button onClick={handleSubmitGrades} disabled={isSubmitting}>
                  {isSubmitting ? "Salvando..." : "Salvar Notas"}
                </Button>
              </DialogFooter>
            </>
          )}
      </DialogContent>
    </Dialog>
  );
}
