import { FileText, GraduationCap, Users } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export const QuickActions = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <Link href="/painel/coordenador/turmas/nova">
        <Card className="cursor-pointer hover:border-primary transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-sm font-medium">Nova Turma</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Cadastrar nova turma
            </p>
          </CardContent>
        </Card>
      </Link>

      <Link href="/painel/coordenador/interessados/novo">
        <Card className="cursor-pointer hover:border-primary transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-sm font-medium">Novo Aluno</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Cadastrar novo aluno
            </p>
          </CardContent>
        </Card>
      </Link>

      <Link href="/painel/coordenador/relatorios">
        <Card className="cursor-pointer hover:border-primary transition-colors">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-accent" />
              </div>
              <CardTitle className="text-sm font-medium">Relatórios</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Gerar relatórios PDF
            </p>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
};
