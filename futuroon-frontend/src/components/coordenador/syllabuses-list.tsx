"use client";

import { BookOpen, Edit, Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { deleteSyllabus } from "@/data-access/syllabus";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Pagination } from "./pagination";

type SyllabusesListProps = {
  meta: PaginationMeta;
  syllabuses: Syllabus[];
};

export function SyllabusesList({ meta, syllabuses }: SyllabusesListProps) {
  const [syllabusToDelete, setSyllabusToDelete] = useState<Syllabus>();

  const router = useRouter();

  if (!syllabuses || syllabuses.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <BookOpen className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              Nenhuma ementa encontrada
            </h3>
          </div>
        </CardContent>
      </Card>
    );
  }

  async function handleDelete(id: string) {
    const deleted = await deleteSyllabus(id);

    if (!deleted.success) {
      toast.error(deleted.message);
      return;
    }

    toast.success("Ementa excluída com sucesso");

    router.refresh();
  }

  return (
    <>
      {/* Ementas List */}
      <div className="grid grid-cols-1 gap-4">
        {syllabuses.map((syllabus) => (
          <Card key={syllabus.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-3">
                  {/* Header */}
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">
                          {syllabus.title}
                        </h3>
                        {/* <Badge variant="outlinePrimary">{syllabus.curso}</Badge> */}
                      </div>
                      {/* {ementa.description && (
                        <p className="text-muted-foreground text-sm line-clamp-2">
                          {ementa.description}
                        </p>
                      )} */}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Carga Horária</p>
                      <p className="font-medium">{syllabus.totalHours}h</p>
                    </div>
                    {/* <div>
                      <p className="text-muted-foreground">Aulas</p>
                      <p className="font-medium">
                        {syllabus.aulas.length} aulas
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Avaliações</p>
                      <p className="font-medium">
                        {syllabus.avaliacoes?.length || 0} avaliações
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Objetivos</p>
                      <p className="font-medium">
                        {syllabus.objetivosGerais.length} objetivos
                      </p>
                    </div> */}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 ml-4">
                  <Link href={`/painel/coordenador/ementas/${syllabus.id}`}>
                    <Button variant="ghost" size="sm" className="w-full">
                      <Eye className="h-4 w-4 mr-2" />
                      Ver
                    </Button>
                  </Link>
                  <Link
                    href={`/painel/coordenador/ementas/${syllabus.id}/editar`}
                  >
                    <Button variant="ghost" size="sm" className="w-full">
                      <Edit className="h-4 w-4 mr-2" />
                      Editar
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSyllabusToDelete(syllabus)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Excluir
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Pagination */}
        <Pagination {...meta} />
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!syllabusToDelete}
        onOpenChange={() => setSyllabusToDelete(undefined)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a ementa{" "}
              <strong>{syllabusToDelete?.title}</strong>? Esta ação não pode ser
              desfeita e pode afetar turmas que utilizam esta ementa.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (syllabusToDelete) handleDelete(syllabusToDelete.id);
              }}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
