import { GraduationCap, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { statusColors } from "@/lib/helpers/status";

interface ClassStudentsCardProps {
  students: Student[];
  classId: string;
}

export function ClassStudentsCard({ students }: ClassStudentsCardProps) {
  return (
    <Card className="shadow-sm border-muted-foreground/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-xl">
              <GraduationCap className="h-5 w-5 text-primary" />
              Alunos Matriculados
            </CardTitle>
            <CardDescription>
              {students.length} {students.length === 1 ? "aluno" : "alunos"}{" "}
              nesta turma
            </CardDescription>
          </div>
          <Link href="/painel/coordenador/aluno">
            <Button
              variant="outlinePrimary"
              size="sm"
              className="font-semibold"
            >
              Gerenciar Alunos
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {students.length === 0 ? (
          <div className="text-center py-16 px-6">
            <Users className="h-12 w-12 mx-auto mb-3 opacity-20 text-muted-foreground" />
            <p className="text-sm font-medium text-muted-foreground">
              Nenhum aluno matriculado ainda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="font-bold py-4">Nome</TableHead>
                  <TableHead className="font-bold">Email</TableHead>
                  <TableHead className="text-right font-bold pr-6">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow
                    key={student.id}
                    className="hover:bg-muted/20 transition-colors"
                  >
                    <TableCell className="font-semibold py-4">
                      {student.name || "Sem nome cadastrado"}
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {student.email || "-"}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Badge
                        variant={statusColors[student.status]}
                        className="font-bold uppercase text-[10px] tracking-tighter"
                      >
                        {student.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
