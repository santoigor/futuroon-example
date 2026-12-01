"use client";

import { BookOpen, Calendar, Clock, Users } from "lucide-react";
import { formatDate } from "@/lib/helpers/format-date";
import { getWeekDay } from "@/lib/helpers/get-week-day";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { ClassActionsCard } from "./class-actions";
import { ClassInstructorCard } from "./class-instructor-card";
import { ClassLessonsCard } from "./class-lessons-card";
import { ClassStudentsCard } from "./class-students-card";
import { ClassSyllabusCard } from "./class-syllabus-card";

interface DetailedClassProps {
  detailedClass: DetailedClass;
  instructor?: ClassInstructor;
  syllabus: DetailedSyllabus;
  students: Student[];
}

export function DetailedClass({
  detailedClass,
  instructor,
  syllabus,
  students,
}: DetailedClassProps) {
  const { class: schoolClass } = detailedClass;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Informações Gerais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Código</p>
                <p className="font-medium">{schoolClass.code}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ementa</p>
                <p className="font-medium">{schoolClass.syllabusName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Instrutor</p>
                <p className="font-medium">{schoolClass.instructorName}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schedule Info */}
        <Card>
          <CardHeader>
            <CardTitle>Agenda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Período</p>
                  <p className="font-medium">
                    {formatDate(schoolClass.startDate)} a{" "}
                    {formatDate(schoolClass.endDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Horário</p>
                  <p className="font-medium">
                    {schoolClass.startTime} - {schoolClass.endTime}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Dias da Semana
                  </p>
                  <p className="font-medium">
                    {schoolClass.daysOfWeek
                      .map((day) => {
                        return getWeekDay(day);
                      })
                      .join(", ")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Alunos</p>
                  <p className="font-medium">{schoolClass.capacity}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ementa Details */}
        <ClassSyllabusCard syllabus={syllabus} />

        {/* Lista de Aulas */}
        <ClassLessonsCard lessons={syllabus.lessons} />

        {/* Instrutores */}
        {instructor && <ClassInstructorCard instructor={instructor} />}

        {/* Alunos Matriculados */}
        <ClassStudentsCard classId={schoolClass.id} students={students} />
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Actions */}
        <ClassActionsCard
          status={schoolClass.status}
          classId={schoolClass.id}
          classCode={schoolClass.code}
        />
      </div>
    </div>
  );
}
