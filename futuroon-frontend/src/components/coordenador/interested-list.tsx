"use client";

import { Mail, Phone, UserCircle } from "lucide-react";
import { statusColors, statusLabels } from "@/lib/helpers/status";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { EnrollInterestedStudentModal } from "./modal/enroll-interested-student";
import { Pagination } from "./pagination";

type InterestedListProps = {
  meta: PaginationMeta;
  students: StudentResponseDto[];
};

export default function InterestedList({
  meta,
  students,
}: InterestedListProps) {
  if (students.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <UserCircle className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              Nenhum aluno interessado encontrado
            </h3>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {students.map((student) => (
        <Card key={student.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <UserCircle className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-lg">{student.name}</h3>
                    <Badge variant={statusColors[student.status]}>
                      {statusLabels[student.status]}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{student.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span>{student.phone}</span>
                    </div>
                    {/* {student.idade && (
                            <div className="flex items-center gap-2">
                              <UserCircle className="h-4 w-4" />
                              <span>{student.idade} anos</span>
                            </div>
                          )} */}

                    {/* {student.escolaridade && (
                            <div className="flex items-center gap-2">
                              <GraduationCap className="h-4 w-4" />
                              <span className="capitalize">
                                {student.escolaridade.replace(/_/g, ' ')}
                              </span>
                            </div>
                          )} */}
                    {/* <div className="flex items-center gap-2 col-span-2">
                            <GraduationCap className="h-4 w-4" />
                            <span className="font-medium">
                              Curso de interesse: {student.cursoInteresse}
                            </span>
                          </div> */}
                  </div>
                </div>
              </div>

              <EnrollInterestedStudentModal interestedStudent={student}>
                <Button variant="outline" size="sm">
                  Cadastrar como aluno
                </Button>
              </EnrollInterestedStudentModal>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Pagination */}
      <Pagination {...meta} />
    </>
  );
}
