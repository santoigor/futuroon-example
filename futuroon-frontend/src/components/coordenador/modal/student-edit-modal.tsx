"use client";

import { Edit3 } from "lucide-react";
import { useState } from "react";
import { StudentEditForm } from "@/components/coordenador/student-edit-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface StudentEditModalProps {
  studentId: string;
  defaultValues: UpdateStudentDto;
  educationalLevels: EducationalLevelResponseDto[];
  racialEthnicities: EthnicRacialResponseDto[];
  genderIdentities: GenderIdentityResponseDto[];
  sexualOrientations: SexualOrientationResponseDto[];
}

export function StudentEditModal({
  studentId,
  defaultValues,
  educationalLevels,
  racialEthnicities,
  genderIdentities,
  sexualOrientations,
}: StudentEditModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Edit3 className="mr-2 h-4 w-4" />
          Editar aluno
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar aluno</DialogTitle>
          <DialogDescription>
            Atualize os dados do aluno e salve as alterações.
          </DialogDescription>
        </DialogHeader>

        <StudentEditForm
          studentId={studentId}
          defaultValues={defaultValues}
          educationalLevels={educationalLevels}
          racialEthnicities={racialEthnicities}
          genderIdentities={genderIdentities}
          sexualOrientations={sexualOrientations}
          onSuccess={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
