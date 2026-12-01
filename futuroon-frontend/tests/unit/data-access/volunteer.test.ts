import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTagMock = vi.hoisted(() => vi.fn());
const revalidatePathMock = vi.hoisted(() => vi.fn());

const registerPublicMock = vi.hoisted(() => vi.fn());
const updateVolunteerStatusMock = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({
  revalidateTag: revalidateTagMock,
  revalidatePath: revalidatePathMock,
}));

vi.mock("server-only", () => ({}));

vi.mock("@/services/volunteer-service", () => ({
  volunteerService: {
    registerPublic: registerPublicMock,
    updateVolunteerStatus: updateVolunteerStatusMock,
    getVolunteers: vi.fn(),
  },
}));

import {
  registerVolunteerPublic,
  updateVolunteerStatus,
} from "@/data-access/volunteer";
import { cacheTags } from "@/lib/constants/cache-tags";

describe("data-access/volunteer", () => {
  beforeEach(() => {
    revalidateTagMock.mockClear();
    revalidatePathMock.mockClear();
    registerPublicMock.mockReset();
    updateVolunteerStatusMock.mockReset();
  });

  it("transforma payload e registra voluntário público", async () => {
    registerPublicMock.mockResolvedValue({ id: "vol-1" });

    const result = await registerVolunteerPublic({
      name: "Ana Souza",
      email: "ana@teste.com",
      phone: "(21) 99999-9999",
      birthDate: "1995-01-10",
      genderIdentityId: 1,
      ethnicityId: 2,
      cpf: "123.456.789-01",
      address: {
        zipCode: "00000000",
        street: "Rua A",
        number: "10",
        complement: "Apto 1",
        neighborhood: "Centro",
        city: "Niteroi",
        state: "rj",
      },
      areaOfInterest: "Educacao",
      motivation: "Contribuir com a comunidade",
      skills: "Comunicacao",
      availability: "Noites",
      hasExperience: true,
      source: "Indicacao",
    });

    expect(result.success).toBe(true);
    expect(registerPublicMock).toHaveBeenCalledWith({
      personalInformation: {
        name: "Ana Souza",
        email: "ana@teste.com",
        phone: "(21) 99999-9999",
        birthDate: "1995-01-10",
        genderIdentityId: 1,
        ethnicityId: 2,
        cpf: "12345678901",
        address: {
          zipCode: "00000-000",
          street: "Rua A",
          number: "10",
          complement: "Apto 1",
          neighborhood: "Centro",
          city: "Niteroi",
          state: "RJ",
        },
      },
      volunteerProfile: {
        areaOfInterest: "Educacao",
        motivation: "Contribuir com a comunidade",
        skills: "Comunicacao",
        availability: "Noites",
        hasExperience: true,
        source: "Indicacao",
      },
    });

    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.volunteers.list,
      "max",
    );
    expect(revalidatePathMock).toHaveBeenCalledWith(
      "/painel/admin/voluntarios",
    );
  });

  it("atualiza status do voluntário e invalida caches", async () => {
    updateVolunteerStatusMock.mockResolvedValue(undefined);

    const result = await updateVolunteerStatus("vol-1", "ATIVO");

    expect(result).toEqual({ success: true, data: undefined });
    expect(updateVolunteerStatusMock).toHaveBeenCalledWith("vol-1", "ATIVO");
    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.volunteers.list,
      "max",
    );
    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.volunteers.byId("vol-1"),
      "max",
    );
    expect(revalidatePathMock).toHaveBeenCalledWith(
      "/painel/admin/voluntarios",
    );
  });
});
