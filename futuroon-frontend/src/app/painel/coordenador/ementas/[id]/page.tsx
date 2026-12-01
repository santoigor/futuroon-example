import { BookOpen } from "lucide-react";
import { SyllabusPage } from "@/components/coordenador/syllabus";
import { Card, CardContent } from "@/components/ui/card";
import { getSyllabusById } from "@/data-access/syllabus";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  const syllabusData = await getSyllabusById(id);

  if (!syllabusData.success) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <BookOpen className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
              <h3 className="text-lg font-medium mb-2">
                Ementa não encontrada
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                A ementa solicitada não existe ou foi removida
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { data: syllabus } = syllabusData;

  return <SyllabusPage syllabus={syllabus} />;
}
