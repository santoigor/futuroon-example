"use client";

import { ClipboardCheck, FileEdit, List } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AddAssessmentDialog } from "@/components/coordenador/modal/add-assessment";
import { AddGradesModal } from "@/components/instructor/modal/add-grades-modal";
import { Button } from "@/components/ui/button";

interface ClassActionButtonsProps {
  classId: string;
  assessments: Assessment[];
  students: InstructorClassStudent[];
}

export function ClassActionButtons({
  classId,
  assessments,
  students,
}: ClassActionButtonsProps) {
  const [gradesModalOpen, setGradesModalOpen] = useState(false);
  const [assessmentModalOpen, setAssessmentModalOpen] = useState(false);

  const handleRequestCreateAssessment = () => {
    setGradesModalOpen(false);
    setAssessmentModalOpen(true);
  };

  return (
    <>
      <div className="flex gap-2">
        <Link href={`/painel/instrutor/turmas/${classId}/diario/novo`}>
          <Button variant="default">
            <FileEdit className="mr-2 h-4 w-4" />
            Lançar Novo Diário
          </Button>
        </Link>

        <AddAssessmentDialog
          classId={classId}
          open={assessmentModalOpen}
          onOpenChange={setAssessmentModalOpen}
        >
          <Button variant="accent">
            <ClipboardCheck className="mr-2 h-4 w-4" />
            Lançar Avaliação
          </Button>
        </AddAssessmentDialog>

        <Button variant="accent" onClick={() => setGradesModalOpen(true)}>
          <ClipboardCheck className="mr-2 h-4 w-4" />
          Lançar Notas
        </Button>

        <Link href={`/painel/instrutor/turmas/${classId}/diario`}>
          <Button variant="outlinePrimary">
            <List className="mr-2 h-4 w-4" />
            Ver Diários
          </Button>
        </Link>
      </div>

      <AddGradesModal
        classId={classId}
        assessments={assessments}
        students={students}
        open={gradesModalOpen}
        onOpenChange={setGradesModalOpen}
        onRequestCreateAssessment={handleRequestCreateAssessment}
      />
    </>
  );
}
