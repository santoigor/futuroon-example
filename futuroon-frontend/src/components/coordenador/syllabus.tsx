"use client";

import { Separator } from "@radix-ui/react-separator";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit,
  FileText,
  Target,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { deleteSyllabus } from "@/data-access/syllabus";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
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
import { BackButton } from "../ui/back-button";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { AddAssessmentDialog } from "./modal/add-assessment";

interface SyllabusPageProps {
  syllabus: DetailedSyllabus;
}

export function SyllabusPage({ syllabus }: SyllabusPageProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { push } = useRouter();

  async function handleDelete() {
    const deleted = await deleteSyllabus(syllabus.id);

    if (!deleted.success) {
      toast.error(deleted.message);
      return;
    }

    push("/painel/coordenador/ementas");
  }
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackButton />
          <div>
            <h1 className="text-3xl font-semibold text-foreground">
              {syllabus.title}
            </h1>
            {/* <p className="text-muted-foreground mt-1">{syllabus.course}</p> */}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/painel/coordenador/ementas/${syllabus.id}/editar`}>
            <Button variant="outlinePrimary">
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
          </Link>
          <AddAssessmentDialog syllabusId={syllabus.id}>
            <Button variant="accent">
              <ClipboardCheck className="h-4 w-4 mr-2" />
              Adicionar Avaliação
            </Button>
          </AddAssessmentDialog>
          {/* <Button variant="outline" onClick={handleDuplicate}>
            <Copy className="h-4 w-4 mr-2" />
            Duplicar
          </Button> */}
          <Button
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Excluir
          </Button>
        </div>
      </div>

      {/* Informações Gerais */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Informações Gerais
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Descrição */}
          {syllabus.description && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">
                Descrição
              </h3>
              <p className="text-sm">{syllabus.description}</p>
            </div>
          )}

          <Separator />

          {/* Métricas */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Carga Horária</p>
                <p className="text-lg font-semibold">{syllabus.totalHours}h</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Aulas</p>
                <p className="text-lg font-semibold">
                  {syllabus.lessons.length}
                </p>
              </div>
            </div>
            {/* <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Award className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avaliações</p>
                <p className="text-lg font-semibold">
                  {syllabus.avaliacoes?.length || 0}
                </p>
              </div>
            </div> */}
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Target className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Objetivos</p>
                <p className="text-lg font-semibold">
                  {syllabus.objectives.length}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Accordion com seções expansíveis */}
      <Accordion
        type="multiple"
        defaultValue={["objetivos", "aulas", "avaliacoes"]}
        className="space-y-4"
      >
        {/* Objetivos Gerais */}
        <AccordionItem value="objetivos" className="border rounded-lg bg-card">
          <AccordionTrigger className="px-6 hover:no-underline">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              <span className="font-semibold">Objetivos Gerais</span>
              <Badge variant="outline">
                {syllabus.objectives.length} objetivos
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <ul className="space-y-2 mt-4">
              {syllabus.objectives.map((objective) => (
                <li key={objective} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>

        {/* Aulas */}
        <AccordionItem value="aulas" className="border rounded-lg bg-card">
          <AccordionTrigger className="px-6 hover:no-underline">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-accent" />
              <span className="font-semibold">Aulas</span>
              <Badge variant="outline">{syllabus.lessons.length} aulas</Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground w-16">
                      #
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                      Tema
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground w-32">
                      Tipo
                    </th>
                    <th className="text-right py-3 px-2 font-medium text-muted-foreground w-24">
                      CH
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {syllabus.lessons.map((lesson) => (
                    <tr
                      key={lesson.order}
                      className="border-b last:border-0 hover:bg-muted/50"
                    >
                      <td className="py-3 px-2 font-medium">{lesson.order}</td>
                      <td className="py-3 px-2">{lesson.title}</td>
                      <td className="py-3 px-2">
                        <Badge variant="outline" className="capitalize">
                          {lesson.type}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-right">
                        {lesson.duration}h
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 font-semibold">
                    <td colSpan={3} className="py-3 px-2 text-right">
                      Total:
                    </td>
                    <td className="py-3 px-2 text-right">
                      {syllabus.totalHours}h
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="avaliacoes" className="border rounded-lg bg-card">
          <AccordionTrigger className="px-6 hover:no-underline">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-green-600" />
              <span className="font-semibold">Avaliações</span>
              <Badge variant="outline">
                {syllabus.assessments.length} avaliações
              </Badge>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                      Título
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground w-32">
                      Tipo
                    </th>
                    <th className="text-right py-3 px-2 font-medium text-muted-foreground w-24">
                      Peso
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {syllabus.assessments.map((assessment) => (
                    <tr
                      key={assessment.id}
                      className="border-b last:border-0 hover:bg-muted/50"
                    >
                      <td className="py-3 px-2">{assessment.title}</td>
                      <td className="py-3 px-2">
                        <Badge variant="outline" className="capitalize">
                          {assessment.type}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-right">
                        {assessment.weight}%
                      </td>
                    </tr>
                  ))}
                  {syllabus.assessments.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="py-6 px-2 text-center text-muted-foreground"
                      >
                        Nenhuma avaliação cadastrada para esta ementa.
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 font-semibold">
                    <td colSpan={2} className="py-3 px-2 text-right">
                      Total:
                    </td>
                    <td className="py-3 px-2 text-right">
                      {syllabus.assessments.reduce(
                        (sum, av) => sum + av.weight,
                        0,
                      )}
                      %
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a ementa{" "}
              <strong>{syllabus.title}</strong>? Esta ação não pode ser desfeita
              e pode afetar turmas que utilizam esta ementa.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
