import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export const volunteerService = {
  async registerPublic(
    data: CreatePublicVolunteerDto,
  ): Promise<VolunteerPublicRegistrationResponseDto> {
    return api.post<
      VolunteerPublicRegistrationResponseDto,
      CreatePublicVolunteerDto
    >("/users/volunteers/public", data);
  },

  async getVolunteers(
    params?: VolunteerListSearchParams,
  ): Promise<PaginatedVolunteersResponseDto> {
    return api.get<PaginatedVolunteersResponseDto>(
      "/users/volunteers",
      params,
      {
        cache: "force-cache",
        tags: [cacheTags.volunteers.list],
      },
    );
  },

  async updateVolunteerStatus(
    id: string,
    status: VolunteerListStatus,
  ): Promise<void> {
    await api.patch<void, UpdateVolunteerStatusDto>(
      `/users/volunteers/${id}/status`,
      {
        status,
      },
    );
  },
};
