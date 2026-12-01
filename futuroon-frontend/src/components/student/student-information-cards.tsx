import { AlertTriangle, Mail, Phone, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/helpers/format-date";
import { handlePhoneMask } from "@/lib/helpers/masks";

interface StudentInformationCardsProps {
  student: StudentAcademicProfileResponseDto;
}

export function StudentPrimaryInfoCards({
  student,
}: StudentInformationCardsProps) {
  const personalInformation = student.personalInformation;
  const responsibleContacts = student.contacts.filter(
    (contact) => contact.type !== "EMERGENCY",
  );

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Informações Básicas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Nome Completo</p>
              <p className="font-medium">{student.studentName}</p>
            </div>
            {personalInformation?.cpf && (
              <div>
                <p className="text-sm text-muted-foreground">CPF</p>
                <p className="font-medium">{personalInformation.cpf}</p>
              </div>
            )}
            {personalInformation?.birthDate && (
              <div>
                <p className="text-sm text-muted-foreground">
                  Data de Nascimento
                </p>
                <p className="font-medium">
                  {formatDate(personalInformation.birthDate)}
                </p>
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Data de Matrícula</p>
              <span>{JSON.stringify(student.enrolledAt)}</span>

              <p className="font-medium">{formatDate(student.enrolledAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Informações de Contato
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{student.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Telefone</p>
              <p className="font-medium">{handlePhoneMask(student.phone)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {responsibleContacts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Responsável
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {responsibleContacts.map((contact) => (
                <div key={contact.id} className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Nome</p>
                    <p className="font-medium">{contact.name}</p>
                  </div>
                  {contact.relationship && (
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Parentesco
                      </p>
                      <p className="font-medium capitalize">
                        {contact.relationship}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground">Telefone</p>
                    <p className="font-medium">
                      {handlePhoneMask(contact.phone)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}

export function StudentSidebarInfoCards({
  student,
}: StudentInformationCardsProps) {
  const personalInformation = student.personalInformation;
  const emergencyContacts = student.contacts.filter(
    (contact) => contact.type === "EMERGENCY",
  );

  return (
    <>
      {(emergencyContacts.length > 0 || student.allergies) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="h-4 w-4" />
              Informações de Emergência
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {emergencyContacts.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-semibold">
                  Contato de Emergência
                </p>
                <div className="space-y-2 pl-4">
                  {emergencyContacts.map((contact) => (
                    <div key={contact.id}>
                      <div>
                        <p className="text-sm text-muted-foreground">Nome</p>
                        <p className="font-medium">{contact.name}</p>
                      </div>
                      {contact.phone && (
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Telefone
                          </p>
                          <p className="font-medium">
                            {handlePhoneMask(contact.phone)}
                          </p>
                        </div>
                      )}
                      {contact.relationship && (
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Parentesco
                          </p>
                          <p className="font-medium capitalize">
                            {contact.relationship}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {student.allergies && (
              <div>
                <p className="mb-2 text-sm font-semibold">
                  Informações de Saúde
                </p>
                <div className="space-y-2 pl-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Alergias</p>
                    <p className="font-medium">{student.allergies}</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Endereço</CardTitle>
        </CardHeader>
        <CardContent>
          {personalInformation?.street ? (
            <div className="space-y-2 text-sm">
              <p>
                {personalInformation.street}, {personalInformation.number}
                {personalInformation.complement
                  ? ` - ${personalInformation.complement}`
                  : ""}
              </p>
              <p className="text-muted-foreground">
                {personalInformation.neighborhood} • {personalInformation.city}/
                {personalInformation.state}
              </p>
              <p className="text-muted-foreground">
                CEP: {personalInformation.zipCode || "--"}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Endereço não informado.
            </p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
