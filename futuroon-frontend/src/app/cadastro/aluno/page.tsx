import { StudentRegistrationWrapper } from "@/components/coordenador/student-registration-wrapper";
import { Card } from "@/components/ui/card";
import { decrypt } from "@/data-access/iron-session";
import { getStudentById } from "@/data-access/student";

export default async function SelfStudentRegistration({
  searchParams,
}: {
  searchParams: Promise<{ token: string }>;
}) {
  const { token } = await searchParams;

  const studentId = (await decrypt(token)) as string | null;

  if (!studentId) {
    return (
      <div className="min-h-screen bg-linear-to-br from-primary/5 to-accent/5 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <Card className="p-6 shadow-lg">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-red-600 mb-2">
                Erro ao carregar dados
              </h2>
              <p className="text-gray-600">
                Link inválido ou expirado. Por favor, tente novamente.
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const studentData = await getStudentById(studentId);

  if (!studentData.success) {
    return (
      <div className="min-h-screen bg-linear-to-br from-primary/5 to-accent/5 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <Card className="p-6 shadow-lg">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-red-600 mb-2">
                Erro ao carregar dados
              </h2>
              <p className="text-gray-600">
                Link inválido ou expirado. Por favor, tente novamente.
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-primary/5 to-accent/5 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Cadastro de Aluno
          </h1>
          <p className="text-lg text-gray-600">
            Preencha o formulário abaixo para se inscrever em nossos cursos
          </p>
        </div>

        {/* Form */}
        <Card className="p-6 shadow-lg">
          <StudentRegistrationWrapper
            student={studentData.data}
            isExternal={true}
          />
        </Card>
      </div>
    </div>
  );
}
