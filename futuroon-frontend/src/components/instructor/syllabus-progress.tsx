"use client";

import { CheckCircle2, ChevronDown, ChevronUp, Eye } from "lucide-react";
import { useState } from "react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface SyllabusProgressProps {
  schoolClass: InstructorSchoolClass;
  syllabus?: DetailedSyllabus;
}

export function SyllabusProgress({
  schoolClass,
  syllabus,
}: SyllabusProgressProps) {
  const [currentLessonExpanded, setCurrentLessonExpanded] = useState(false);
  const [nextLesson1Expanded, setNextLesson1Expanded] = useState(false);
  const [nextLesson2Expanded, setNextLesson2Expanded] = useState(false);

  // Map taught lessons by id
  const taughtLessonsMap = new Map<string, InstructorClassLesson[]>();

  schoolClass.lessons.forEach((journal) => {
    const existing = taughtLessonsMap.get(journal.id) || [];
    taughtLessonsMap.set(journal.id, [...existing, journal]);
  });

  const totalLessons = schoolClass.totalLessons;
  const completedLessonsCount = schoolClass.taughtLessons;

  const progressPercentage =
    totalLessons > 0
      ? Math.round((completedLessonsCount / totalLessons) * 100)
      : 0;

  const sortedLessons = [...schoolClass.lessons].sort(
    (a, b) => a.order - b.order,
  );
  let currentLesson: InstructorClassLesson | null = null;
  const nextLessons: InstructorClassLesson[] = [];

  for (let i = sortedLessons.length - 1; i >= 0; i--) {
    if (taughtLessonsMap.has(sortedLessons[i].id)) {
      currentLesson = sortedLessons[i];
      break;
    }
  }

  for (const lesson of sortedLessons) {
    if (!taughtLessonsMap.has(lesson.id)) {
      nextLessons.push(lesson);
      if (nextLessons.length === 2) break;
    }
  }

  const LessonItem = ({
    lesson,
    label,
    isExpanded,
    toggleExpanded,
  }: {
    lesson: InstructorClassLesson;
    label: string;
    isExpanded: boolean;
    toggleExpanded: () => void;
  }) => (
    <div className="border rounded-lg overflow-hidden">
      {/* Changed div to button for accessibility and fixed static element interaction */}
      <button
        type="button"
        onClick={toggleExpanded}
        className="w-full text-left flex items-center justify-between p-3 hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex-1">
          <p className="text-xs text-muted-foreground mb-1">{label}</p>
          <div className="flex items-center gap-2">
            <p className="font-medium text-sm">
              Aula {lesson.order}: {lesson.title}
            </p>
            {/* <Badge
              variant={statusColors[lesson.type]}
              className="text-[10px] px-1.5 py-0 h-4"
            >
              {statusLabels[lesson.type]}
            </Badge> */}
          </div>
          {/* <p className="text-xs text-muted-foreground mt-1">
            {lesson.duration}h
          </p> */}
        </div>
        <div className="ml-2 h-8 w-8 flex items-center justify-center">
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </div>
      </button>

      {/* {isExpanded && (
        <div className="border-t p-4 bg-accent/5 space-y-3">
          <div>
            <p className="text-sm font-medium mb-1">Objectives:</p>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-0.5">
              {lesson.objectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>

          {lesson.content.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-1">Content:</p>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-0.5">
                {lesson.content.map((cont, idx) => (
                  <li key={idx}>{cont}</li>
                ))}
              </ul>
            </div>
          )}

          {lesson.resources && lesson.resources.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-1">Resources:</p>
              <p className="text-sm text-muted-foreground">
                {lesson.resources.join(", ")}
              </p>
            </div>
          )}
        </div>
      )} */}
    </div>
  );

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="text-xl">Progresso de ementa</CardTitle>
            <CardDescription className="line-clamp-1">
              {schoolClass.syllabusTitle}
            </CardDescription>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="shrink-0">
                <Eye className="mr-2 h-4 w-4" />
                Ver ementa completa
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{schoolClass.syllabusTitle}</DialogTitle>
                <DialogDescription>
                  {syllabus?.description ||
                    schoolClass.syllabusDescription ||
                    `${totalLessons} aula(s) planejada(s)`}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                <section>
                  <p className="text-sm font-semibold mb-2">Objetivos gerais</p>
                  {syllabus?.objectives && syllabus.objectives.length > 0 ? (
                    <ul className="space-y-2">
                      {syllabus.objectives.map((objective) => (
                        <li
                          key={objective}
                          className="flex items-start gap-2 text-sm"
                        >
                          <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                          <span>{objective}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Nenhum objetivo geral cadastrado para esta ementa.
                    </p>
                  )}
                </section>

                <section>
                  <p className="text-sm font-semibold mb-2">Aulas da ementa</p>
                  {(syllabus?.lessons?.length ?? sortedLessons.length) > 0 ? (
                    <div className="space-y-2">
                      {(syllabus?.lessons ?? sortedLessons).map((lesson) => (
                        <div
                          key={lesson.id}
                          className="flex items-center gap-3 p-3 border rounded-lg text-sm bg-card"
                        >
                          <CheckCircle2
                            className={`h-5 w-5 shrink-0 ${
                              taughtLessonsMap.has(lesson.id)
                                ? "text-primary"
                                : "text-muted-foreground/30"
                            }`}
                          />
                          <span className="flex-1 font-medium">
                            Aula {lesson.order}: {lesson.title}
                          </span>
                          <Badge
                            variant="outlinePrimary"
                            className="text-[10px]"
                          >
                            {taughtLessonsMap.has(lesson.id)
                              ? "Ministrada"
                              : "Pendente"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Esta turma ainda não possui aulas cadastradas na ementa.
                    </p>
                  )}
                </section>

                <section>
                  <p className="text-sm font-semibold mb-2">
                    Avaliações da ementa
                  </p>
                  {syllabus?.assessments && syllabus.assessments.length > 0 ? (
                    <div className="space-y-2">
                      {syllabus.assessments.map((assessment) => (
                        <div
                          key={assessment.id}
                          className="flex items-center justify-between gap-3 p-3 border rounded-lg text-sm bg-card"
                        >
                          <div>
                            <p className="font-medium">{assessment.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {assessment.type}
                            </p>
                          </div>
                          <Badge variant="outline">
                            Peso {assessment.weight}%
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Nenhuma avaliação cadastrada para esta ementa.
                    </p>
                  )}
                </section>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mt-6 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground font-medium">
              Aulas Ministradas
            </span>
            <span className="font-bold text-primary">
              {completedLessonsCount}/{totalLessons} aula(s)
            </span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <p className="text-[11px] text-muted-foreground text-right">
            {progressPercentage}% concluído
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {currentLesson && (
          <LessonItem
            lesson={currentLesson}
            label="Próxima aula"
            isExpanded={currentLessonExpanded}
            toggleExpanded={() =>
              setCurrentLessonExpanded(!currentLessonExpanded)
            }
          />
        )}

        {nextLessons.map((lesson, index) => (
          <LessonItem
            key={lesson.id}
            lesson={lesson}
            label="Próxima aula (2)"
            isExpanded={index === 0 ? nextLesson1Expanded : nextLesson2Expanded}
            toggleExpanded={() =>
              index === 0
                ? setNextLesson1Expanded(!nextLesson1Expanded)
                : setNextLesson2Expanded(!nextLesson2Expanded)
            }
          />
        ))}

        {!currentLesson && nextLessons.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg">
            <p className="text-sm text-muted-foreground">
              Sem aulas cadastradas
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
