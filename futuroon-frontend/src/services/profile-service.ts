import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export const profileService = {
  async getMyProfile(): Promise<PersonalInformationResponseDto> {
    return api.get<PersonalInformationResponseDto>(
      "/users/profile",
      undefined,
      {
        cache: "force-cache",
        tags: [cacheTags.profile.me],
      },
    );
  },

  async createProfile(
    data: CreatePersonalInformationRequestDto,
  ): Promise<PersonalInformationResponseDto> {
    return api.post<
      PersonalInformationResponseDto,
      CreatePersonalInformationRequestDto
    >("/users/profile", data);
  },
};
