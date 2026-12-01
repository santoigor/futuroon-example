import { Eye, UserPlus } from "lucide-react";
import Link from "next/link";
import { handlePhoneMask } from "@/lib/helpers/masks";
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

type InstructorsTableProps = {
  meta: PaginationMeta;
  instructors: InstructorDirectoryItem[];
};

export function InstructorsTable({ meta, instructors }: InstructorsTableProps) {
  if (instructors.length === 0) {
    return (
      <Card>
        <CardContent className="p-0">
          <div className="py-12 text-center">
            <UserPlus className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              Nenhum instrutor encontrado
            </h3>
            <p className="text-sm text-muted-foreground">
              Ajuste os filtros de busca ou convide um novo instrutor.
            </p>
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
              <TableHead>Turmas</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {instructors.map((instructor) => (
              <TableRow key={instructor.id}>
                <TableCell className="font-medium">{instructor.name}</TableCell>
                <TableCell>{instructor.email}</TableCell>
                <TableCell>
                  {instructor.phone ? handlePhoneMask(instructor.phone) : "--"}
                </TableCell>
                <TableCell>
                  <span className="font-medium">{instructor.classesCount}</span>
                  {instructor.activeClassesCount > 0 && (
                    <span className="text-muted-foreground text-xs ml-1">
                      ({instructor.activeClassesCount} em andamento)
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={instructor.isActive ? "success" : "default"}>
                    {instructor.isActive ? "Ativo" : "Inativo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    href={`/painel/coordenador/instrutores/${instructor.id}`}
                  >
                    <Button variant="ghost" size="icon" title="Ver detalhes">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Pagination {...meta} itemLabel="instrutores" />
      </CardContent>
    </Card>
  );
}
