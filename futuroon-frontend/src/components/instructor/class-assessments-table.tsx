"use client";

import { Award } from "lucide-react";
import { useState } from "react";
import { ViewAssessmentGradesModal } from "@/components/instructor/modal/view-assessment-grades";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ClassAssessmentsTableProps {
  assessments?: Assessment[];
}

export function ClassAssessmentsTable({
  assessments = [],
}: ClassAssessmentsTableProps) {
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>("");
  const [selectedAssessmentTitle, setSelectedAssessmentTitle] =
    useState<string>("");
  const [gradesModalOpen, setGradesModalOpen] = useState(false);

  const handleViewGrades = (assessmentId: string, title: string) => {
    setSelectedAssessmentId(assessmentId);
    setSelectedAssessmentTitle(title);
    setGradesModalOpen(true);
  };
  if (assessments.length === 0) {
    return (
      <>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-green-600" />
              Avaliações
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma avaliação lançada para esta turma.
            </div>
          </CardContent>
        </Card>

        <ViewAssessmentGradesModal
          assessmentId={selectedAssessmentId}
          assessmentTitle={selectedAssessmentTitle}
          open={gradesModalOpen}
          onOpenChange={setGradesModalOpen}
        />
      </>
    );
  }

  const totalWeight = assessments.reduce((sum, av) => sum + av.weight, 0);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-green-600" />
            Avaliações
            <Badge variant="outline">{assessments.length} avaliações</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                    Título
                  </th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground w-32">
                    Tipo
                  </th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground w-32">
                    Data
                  </th>
                  <th className="text-right py-3 px-2 font-medium text-muted-foreground w-24">
                    Peso
                  </th>
                </tr>
              </thead>
              <tbody>
                {assessments.map((assessment) => (
                  <tr
                    key={assessment.id}
                    className="border-b last:border-0 hover:bg-muted/50 cursor-pointer"
                    onClick={() =>
                      handleViewGrades(assessment.id, assessment.title)
                    }
                  >
                    <td className="py-3 px-2">{assessment.title}</td>
                    <td className="py-3 px-2">
                      <Badge variant="outline" className="capitalize">
                        {assessment.type.toLowerCase()}
                      </Badge>
                    </td>
                    <td className="py-3 px-2">
                      {new Date(assessment.date).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {assessment.weight}%
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 font-semibold">
                  <td colSpan={3} className="py-3 px-2 text-right">
                    Total:
                  </td>
                  <td className="py-3 px-2 text-right">{totalWeight}%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      <ViewAssessmentGradesModal
        assessmentId={selectedAssessmentId}
        assessmentTitle={selectedAssessmentTitle}
        open={gradesModalOpen}
        onOpenChange={setGradesModalOpen}
      />
    </>
  );
}
