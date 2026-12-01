import { StudentRegistrationWizard } from "@/components/forms/student-registration-wizard";
import { getClasses } from "@/data-access/class";
import { getCoursesLookup } from "@/data-access/course";
import {
  getEducationalLevels,
  getEthnicRacialOptions,
  getGenderIdentities,
  getSexualOrientations,
} from "@/data-access/lookup";
import { Card } from "../ui/card";

interface StudentRegistrationWrapperProps {
  student?: StudentResponseDto | null;
  isExternal?: boolean;
}

export async function StudentRegistrationWrapper({
  student,
  isExternal,
}: StudentRegistrationWrapperProps) {
  const [
    coursesData,
    classesData,
    ethnicRacialData,
    genderIdentitiesData,
    sexualOrientationsData,
    educationalLevelsData,
  ] = await Promise.all([
    getCoursesLookup(),
    getClasses(),
    getEthnicRacialOptions(),
    getGenderIdentities(),
    getSexualOrientations(),
    getEducationalLevels(),
  ]);

  if (
    !coursesData.success ||
    !classesData.success ||
    !ethnicRacialData.success ||
    !genderIdentitiesData.success ||
    !sexualOrientationsData.success ||
    !educationalLevelsData.success
  ) {
    return (
      <div className="min-h-screen bg-linear-to-br from-primary/5 to-accent/5 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <Card className="p-6 shadow-lg">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-red-600 mb-2">
                Erro ao carregar dados
              </h2>
              <p className="text-gray-600">
                {coursesData.message ??
                  ethnicRacialData.message ??
                  genderIdentitiesData.message ??
                  classesData.message ??
                  sexualOrientationsData.message ??
                  educationalLevelsData.message}
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <StudentRegistrationWizard
      courses={coursesData.data}
      classes={classesData.data.data}
      student={student}
      isExternal={isExternal}
      sexualOrientations={sexualOrientationsData.data}
      genderIdentities={genderIdentitiesData.data}
      educationalLevels={educationalLevelsData.data}
      racialEthnicities={ethnicRacialData.data}
    />
  );
}
