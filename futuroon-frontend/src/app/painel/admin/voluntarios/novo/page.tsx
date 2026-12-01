import { VolunteerRegistrationWrapper } from "@/components/coordenador/volunteer-registration-wrapper";
import { BackButton } from "@/components/ui/back-button";
import { Card } from "@/components/ui/card";
import { CopyLinkButton } from "@/components/ui/copy-link-button";

export default async function NovoVoluntarioPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <BackButton />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Cadastrar Voluntario
            </h1>
            <p className="text-gray-600 mt-1">
              Preencha o formulário passo a passo
            </p>
          </div>
        </div>

        <CopyLinkButton
          linkPath="/cadastro/voluntario"
          title="Link de Cadastro Publico"
          description="Compartilhe este link para que voluntarios possam se cadastrar diretamente"
          buttonText="Obter Link Publico"
        />
      </div>

      <Card className="p-6">
        <VolunteerRegistrationWrapper />
      </Card>
    </div>
  );
}
