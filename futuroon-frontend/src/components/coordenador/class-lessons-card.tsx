"use client";

import { BookOpen, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EditLessonDialog } from "./modal/edit-lesson";

interface SyllabusLessonsCardProps {
  lessons: Lesson[];
}

export function ClassLessonsCard({ lessons }: SyllabusLessonsCardProps) {
  const sortedLessons = [...lessons].sort((a, b) => a.order - b.order);

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="space-y-1">
          <CardTitle className="text-xl flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Conteúdo Programático
          </CardTitle>
          <CardDescription>
            {lessons.length} aulas estruturadas na ementa
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3">
          {sortedLessons.length > 0 ? (
            sortedLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="flex items-center justify-between p-4 border rounded-xl hover:bg-muted/40 transition-all group"
              >
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center bg-primary/10 text-primary text-xs font-bold rounded-full h-6 w-6">
                      {lesson.order}
                    </span>
                    <p className="font-semibold text-sm sm:text-base leading-none">
                      {lesson.title}
                    </p>
                    <Badge
                      variant="secondary"
                      className="text-[10px] uppercase tracking-wider font-bold"
                    >
                      {lesson.type}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-muted-foreground">
                    <p className="text-xs">
                      Duração:{" "}
                      <span className="text-foreground">
                        {lesson.duration} min
                      </span>
                    </p>
                    {lesson.description && (
                      <p className="text-xs truncate max-w-50 sm:max-w-md">
                        • {lesson.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <EditLessonDialog lesson={lesson}>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Editar"
                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </EditLessonDialog>

                  {/* <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                    onClick={() => onReschedule?.(aula)}
                    title="Reagendar Aula"
                  >
                    <CalendarClock className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => onCancel?.(aula)}
                    title="Cancelar Aula"
                  >
                    <Ban className="h-4 w-4" />
                  </Button> */}
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center border border-dashed rounded-lg text-muted-foreground">
              Nenhuma aula cadastrada nesta ementa.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
