import { Calendar, GraduationCap, Plus } from "lucide-react";
import Link from "next/link";
import { getRecentClasses } from "@/data-access/class";
import { formatDate } from "@/lib/helpers/format-date";
import { statusColors } from "@/lib/helpers/status";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

export const RecentClassesCard = async () => {
  const recentClassesData = await getRecentClasses();

  if (!recentClassesData.success) {
    return (
      <Card>
        <CardContent className="text-center mt-4">
          {recentClassesData.message}
        </CardContent>
      </Card>
    );
  }

  const { data: recents } = recentClassesData;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Turmas Recentes</CardTitle>
            <CardDescription>Últimas turmas cadastradas</CardDescription>
          </div>
          <Link href="/painel/coordenador/turmas">
            <Button variant="ghost" size="sm">
              Ver todas
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recents.map((recent) => (
            <div
              key={recent.id}
              className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm truncate">{recent.code}</p>
                  <Badge
                    variant={statusColors[recent.status]}
                    className="text-xs"
                  >
                    {recent.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {recent.syllabus.title}
                </p>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(recent.startDate)} -{" "}
                    {formatDate(recent.endDate)}
                  </span>
                  {/* <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {recent.vagasOcupadas}/{recent.vagasTotal}
                  </span> */}
                </div>
              </div>
              <Link href={`/painel/coordenador/turmas/${recent.id}`}>
                <Button variant="ghost" size="sm">
                  Detalhes
                </Button>
              </Link>
            </div>
          ))}

          {recents.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <GraduationCap className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhuma turma cadastrada</p>
              <Link href="/painel/coordenador/turmas/nova">
                <Button variant="outlinePrimary" size="sm" className="mt-3">
                  <Plus className="h-4 w-4 mr-2" />
                  Cadastrar primeira turma
                </Button>
              </Link>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
