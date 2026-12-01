import { BookOpenText, Info, Target } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface SyllabusDetailsCardProps {
  syllabus: DetailedSyllabus;
}

export function ClassSyllabusCard({ syllabus }: SyllabusDetailsCardProps) {
  return (
    <Card className="shadow-sm border-muted-foreground/20">
      <CardHeader>
        <div className="flex items-center gap-2 mb-1">
          <BookOpenText className="w-5 h-5 text-primary" />
          <CardTitle>Detalhes da Ementa</CardTitle>
        </div>
        <CardDescription className="text-base font-semibold text-foreground">
          {syllabus.title}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Seção de Descrição */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
            <Info className="w-4 h-4" />
            Descrição
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground bg-muted/30 p-3 rounded-lg border border-border/50">
            {syllabus.description ||
              "Nenhuma descrição detalhada fornecida para esta ementa."}
          </p>
        </section>

        <Separator className="opacity-50" />

        {/* Seção de Objetivos */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
            <Target className="w-4 h-4" />
            Objetivos Gerais
          </div>

          {syllabus.objectives.length > 0 ? (
            <ul className="grid gap-2">
              {syllabus.objectives.map((goal) => (
                <li
                  key={goal}
                  className="flex items-start gap-3 text-sm text-muted-foreground group"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60 group-hover:bg-primary transition-colors" />
                  {goal}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm italic text-muted-foreground">
              Nenhum objetivo específico listado.
            </p>
          )}
        </section>

        {/* Badge de Horas Opcional */}
        {syllabus.totalHours && (
          <div className="pt-2">
            <div className="inline-flex items-center rounded-md bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
              Carga Horária Total: {syllabus.totalHours}h
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
