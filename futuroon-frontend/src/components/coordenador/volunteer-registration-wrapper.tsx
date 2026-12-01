import { VolunteerRegistrationWizard } from "@/components/forms/volunteer-registration-wizard";
import { Card } from "@/components/ui/card";
import {
  getEthnicRacialOptions,
  getGenderIdentities,
} from "@/data-access/lookup";

interface VolunteerRegistrationWrapperProps {
  isExternal?: boolean;
}

export async function VolunteerRegistrationWrapper({
  isExternal = false,
}: VolunteerRegistrationWrapperProps) {
  const [ethnicRacialData, genderIdentitiesData] = await Promise.all([
    getEthnicRacialOptions(),
    getGenderIdentities(),
  ]);

  if (!ethnicRacialData.success || !genderIdentitiesData.success) {
    return (
      <div className="min-h-screen bg-linear-to-br from-primary/5 to-accent/5 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <Card className="p-6 shadow-lg">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-red-600 mb-2">
                Erro ao carregar dados
              </h2>
              <p className="text-gray-600">
                {ethnicRacialData.message ?? genderIdentitiesData.message}
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <VolunteerRegistrationWizard
      isExternal={isExternal}
      genderIdentities={genderIdentitiesData.data}
      ethnicRacialOptions={ethnicRacialData.data}
    />
  );
}
