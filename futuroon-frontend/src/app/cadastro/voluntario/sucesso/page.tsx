import { CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function VolunteerRegistrationSuccessPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-primary/5 to-accent/5 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Card className="p-8 shadow-lg text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Cadastro enviado com sucesso
          </h1>

          <p className="text-base text-gray-600 mb-6">
            Obrigado por se voluntariar. Sua inscricao foi recebida e nossa
            equipe entrara em contato em breve.
          </p>
        </Card>
      </div>
    </div>
  );
}
