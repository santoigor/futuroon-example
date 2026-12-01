"use client";

import { Eye } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ErrorsTableProps {
  rows: DeveloperErrorLogItemDto[];
}

function formatTimestamp(value: string): string {
  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Data inválida";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(parsedDate);
}

export function ErrorsTable({ rows }: ErrorsTableProps) {
  const [selectedError, setSelectedError] =
    useState<DeveloperErrorLogItemDto | null>(null);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Path</TableHead>
            <TableHead>Timestamp</TableHead>
            <TableHead className="w-16 text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="text-center text-muted-foreground"
              >
                Nenhum erro encontrado para os filtros informados.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((errorItem, index) => (
              <TableRow
                key={`${errorItem.id || "no-id"}-${errorItem.timestamp}-${errorItem.path}-${index}`}
              >
                <TableCell className="font-mono text-xs">
                  {errorItem.id}
                </TableCell>
                <TableCell>{errorItem.statusCode}</TableCell>
                <TableCell className="font-mono text-xs">
                  {errorItem.path}
                </TableCell>
                <TableCell>{formatTimestamp(errorItem.timestamp)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Visualizar log completo"
                    onClick={() => setSelectedError(errorItem)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Dialog
        open={Boolean(selectedError)}
        onOpenChange={(open) => !open && setSelectedError(null)}
      >
        <DialogContent className="max-h-[80vh] max-w-3xl overflow-hidden">
          <DialogHeader>
            <DialogTitle>Detalhes do log de erro</DialogTitle>
            <DialogDescription>
              Registro completo do erro selecionado.
            </DialogDescription>
          </DialogHeader>

          {selectedError && (
            <div className="space-y-4 overflow-y-auto pr-1">
              <div className="grid grid-cols-1 gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                <p>
                  <span className="font-medium text-foreground">ID:</span>{" "}
                  {selectedError.id}
                </p>
                <p>
                  <span className="font-medium text-foreground">Status:</span>{" "}
                  {selectedError.statusCode}
                </p>
                <p className="sm:col-span-2">
                  <span className="font-medium text-foreground">Path:</span>{" "}
                  {selectedError.path}
                </p>
                <p className="sm:col-span-2">
                  <span className="font-medium text-foreground">
                    Timestamp:
                  </span>{" "}
                  {formatTimestamp(selectedError.timestamp)}
                </p>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-foreground">
                  Mensagem completa
                </p>
                <pre className="max-h-[45vh] overflow-auto rounded-md border bg-muted/30 p-4 text-xs leading-relaxed whitespace-pre-wrap wrap-break-word">
                  {selectedError.message}
                </pre>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
