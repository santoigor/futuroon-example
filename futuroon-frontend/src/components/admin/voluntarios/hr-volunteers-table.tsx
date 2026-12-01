"use client";

import { RefreshCcw, Users } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UpdateVolunteerStatusDialog } from "./modal/update-volunteer-status";

interface HrVolunteersTableProps {
  volunteers: VolunteerListItemDto[];
  meta: PaginationMeta;
}

const volunteerStatusConfig: Record<
  VolunteerListStatus,
  { label: string; variant: "accent" | "default" | "success" }
> = {
  NOVO: { label: "Novo", variant: "accent" },
  CONTATADO: { label: "Contatado", variant: "default" },
  ATIVO: { label: "Ativo", variant: "success" },
};

export function HrVolunteersTable({
  volunteers,
  meta,
}: HrVolunteersTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  if (volunteers.length === 0) {
    return (
      <Card>
        <CardContent className="p-0">
          <div className="py-12 text-center">
            <Users className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              Nenhum voluntário encontrado
            </h3>
            <p className="text-sm text-muted-foreground">
              Tente ajustar os filtros para continuar
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const startItem = meta.currentPage * meta.pageSize + 1;
  const endItem = Math.min(
    (meta.currentPage + 1) * meta.pageSize,
    meta.totalItems,
  );

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {volunteers.map((volunteer) => (
              <TableRow key={volunteer.userId}>
                <TableCell className="font-medium">{volunteer.name}</TableCell>
                <TableCell>{volunteer.email}</TableCell>
                <TableCell>{volunteer.phone}</TableCell>
                <TableCell>
                  <Badge
                    variant={volunteerStatusConfig[volunteer.status].variant}
                  >
                    {volunteerStatusConfig[volunteer.status].label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <UpdateVolunteerStatusDialog
                    volunteerId={volunteer.userId}
                    volunteerName={volunteer.name}
                    currentStatus={volunteer.status}
                  >
                    <Button variant="ghost" size="icon" title="Mudar status">
                      <RefreshCcw className="h-4 w-4" />
                    </Button>
                  </UpdateVolunteerStatusDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t">
            <div className="text-sm text-muted-foreground">
              Mostrando <span className="font-medium">{startItem}</span> a{" "}
              <span className="font-medium">{endItem}</span> de{" "}
              <span className="font-medium">{meta.totalItems}</span> voluntários
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(meta.currentPage - 1)}
                disabled={meta.currentPage === 0}
              >
                Anterior
              </Button>

              <div className="flex items-center gap-1">
                {Array.from(
                  { length: meta.totalPages },
                  (_, index) => index,
                ).map((page) => (
                  <Button
                    key={page}
                    variant={meta.currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(page)}
                    className="min-w-10"
                  >
                    {page + 1}
                  </Button>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(meta.currentPage + 1)}
                disabled={meta.currentPage >= meta.totalPages - 1}
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
