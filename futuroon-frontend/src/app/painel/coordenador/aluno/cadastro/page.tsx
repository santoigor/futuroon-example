import { StudentRegistrationWrapper } from "@/components/coordenador/student-registration-wrapper";
import { BackButton } from "@/components/ui/back-button";
import { Card } from "@/components/ui/card";

export default async function Page() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <BackButton />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Cadastrar Aluno
            </h1>
            <p className="text-gray-600 mt-1">
              Preencha o formulário passo a passo
            </p>
          </div>
        </div>
      </div>

      <Card className="p-6">
        <StudentRegistrationWrapper />
      </Card>
    </div>
  );
}
