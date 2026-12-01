import { VolunteerRegistrationWrapper } from "@/components/coordenador/volunteer-registration-wrapper";
import { Card } from "@/components/ui/card";

export default async function SelfVolunteerRegistration() {
  return (
    <div className="min-h-screen bg-linear-to-br from-primary/5 to-accent/5 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Cadastro de Voluntario
          </h1>
          <p className="text-lg text-gray-600">
            Preencha o formulario abaixo para concluir seu cadastro
          </p>
        </div>

        <Card className="p-6 shadow-lg">
          <VolunteerRegistrationWrapper isExternal={true} />
        </Card>
      </div>
    </div>
  );
}
