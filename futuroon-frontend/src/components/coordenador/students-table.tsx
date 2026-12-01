import { Eye, Link2, RefreshCcw, Users } from "lucide-react";
import Link from "next/link";
import { LinkStudentClassDialog } from "@/components/coordenador/modal/link-student-class";
import { UpdateStudentStatusDialog } from "@/components/coordenador/modal/update-student-status";
import { statusColors, statusLabels } from "@/lib/helpers/status";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Pagination } from "./pagination";

type InterestedListProps = {
  meta: PaginationMeta;
  students: StudentResponseDto[];
};

export function StudentsTable({ meta, students }: InterestedListProps) {
  if (students.length === 0) {
    return (
      <Card>
        <CardContent className="p-0">
          <div className="py-12 text-center">
            <Users className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              Nenhum aluno encontrado
            </h3>
          </div>
        </CardContent>
      </Card>
    );
  }
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telefone</TableHead>
              {/* <TableHead>Turma</TableHead> */}
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell className="font-medium">{student.name}</TableCell>
                <TableCell>{student.email}</TableCell>
                <TableCell>{student.phone}</TableCell>
                {/* <TableCell>{student.class || '-'}</TableCell> */}
                <TableCell>
                  <Badge variant={statusColors[student.status]}>
                    {statusLabels[student.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/painel/coordenador/aluno/${student.id}`}>
                      <Button variant="ghost" size="icon" title="Ver Detalhes">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>

                    <LinkStudentClassDialog
                      studentId={student.id}
                      studentName={student.name}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Vincular turma"
                      >
                        <Link2 className="h-4 w-4" />
                      </Button>
                    </LinkStudentClassDialog>

                    <UpdateStudentStatusDialog
                      studentId={student.id}
                      studentName={student.name}
                      currentStatus={student.status}
                    >
                      <Button variant="ghost" size="icon" title="Mudar status">
                        <RefreshCcw className="h-4 w-4" />
                      </Button>
                    </UpdateStudentStatusDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Pagination */}
        <Pagination {...meta} />
      </CardContent>
    </Card>
  );
}
