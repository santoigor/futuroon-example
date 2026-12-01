"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

interface StudentsTableProps {
  students: InstructorClassStudent[];
}

export function StudentsTable({ students }: StudentsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredStudents = useMemo(() => {
    return students.filter(
      (student) =>
        student.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.studentEmail.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [students, searchQuery]);

  //   const getStudentStats = (studentId: string) => {
  //     return { absences: 2, average: "8.5" };
  //   };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <CardTitle>Alunos Matriculados</CardTitle>
            <CardDescription>
              {`${filteredStudents.length} aluno(s) encontrado(s)`}
            </CardDescription>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Pesquisar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filteredStudents.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            {students.length === 0
              ? "Nenhum aluno matriculado ainda."
              : `Nenhum aluno encontrado para "${searchQuery}"`}
          </p>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40%]">Nome</TableHead>
                  <TableHead className="text-center">Faltas</TableHead>
                  <TableHead className="text-center">Média</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => {
                  //   const stats = getStudentStats(student.id);
                  return (
                    <TableRow key={student.enrollmentId}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <span className="text-xs font-semibold text-primary">
                              {student.studentName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="truncate">
                            <p className="font-medium truncate">
                              {student.studentName}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {student.studentEmail}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {/* <span
                          className={
                            stats.absences > 3
                              ? "text-destructive font-medium"
                              : "text-muted-foreground"
                          }
                        >
                          {stats.absences}
                        </span> */}
                      </TableCell>
                      <TableCell className="text-center font-medium text-green-600">
                        {/* {stats.average} */}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="default">MATRICULADO</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link
                            href={`/painel/instrutor/alunos/${student.studentId}`}
                          >
                            Ver Detalhes
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
