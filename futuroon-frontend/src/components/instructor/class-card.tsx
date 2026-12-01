"use client";

import { BookOpen, Calendar, FileEdit } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/helpers/format-date";
import { statusColors, statusLabels } from "@/lib/helpers/status";

interface SchoolClassCardProps {
  schoolClass: InstructorClass;
}

export function SchoolClassCard({ schoolClass }: SchoolClassCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{schoolClass.code}</CardTitle>
            <CardDescription className="mt-1">
              {schoolClass.syllabusTitle}
            </CardDescription>
          </div>
          <Badge variant={statusColors[schoolClass.status]}>
            {statusLabels[schoolClass.status]}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>
            {formatDate(schoolClass.startDate)} -{" "}
            {formatDate(schoolClass.endDate)}
          </span>
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between text-sm mb-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="h-4 w-4" />
              <span>Progresso das Aulas</span>
            </div>
            <span className="font-semibold text-primary">
              {schoolClass.taughtLessons}/{schoolClass.totalLessons}
            </span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all"
              style={{ width: `${schoolClass.progressPercentage}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {schoolClass.progressPercentage}% concluído
          </p>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2">
        <Link
          href={`/painel/instrutor/turmas/${schoolClass.id}/diario/novo`}
          className="flex-1"
        >
          <Button variant="default" className="w-full" size="sm">
            <FileEdit className="mr-2 h-4 w-4" />
            Lançar Diário
          </Button>
        </Link>
        <Link href={`/painel/instrutor/turmas/${schoolClass.id}`}>
          <Button variant="outlinePrimary" size="sm">
            Ver Detalhes
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
