"use client";

import Link from "next/link";
import { Badge, type BadgeVariant } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

interface ClassInstructorCardProps {
  instructor: ClassInstructor;
}

export const ClassInstructorCard = ({
  instructor,
}: ClassInstructorCardProps) => {
  const getInstructorStatus = () => {
    if (instructor.isActive) return { variant: "success", label: "Ativo" };

    return { variant: "default", label: "Inativo" };
  };

  const instructorStatus = getInstructorStatus();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Instrutor</CardTitle>
            <CardDescription>Instrutor alocado para esta turma</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium">{instructor.name}</p>
                <Badge variant={instructorStatus.variant as BadgeVariant}>
                  {instructorStatus.label}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {instructor.email}
              </p>
            </div>
            <Link href={`/painel/coordenador/instrutores/${instructor.id}`}>
              <Button variant="ghost" size="sm">
                Ver Detalhes
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
