import { api } from "@/lib/api-client";
import { cacheTags, withCommonLookupTags } from "@/lib/constants/cache-tags";

export const lookupService = {
  async getEthnicRacialOptions(): Promise<EthnicRacialResponseDto[]> {
    return api.get<EthnicRacialResponseDto[]>(
      "/users/lookups/ethnic-racial",
      undefined,
      {
        cache: "force-cache",
        tags: withCommonLookupTags([cacheTags.lookup.ethnicRacial]),
      },
    );
  },

  async getGenderIdentities(): Promise<GenderIdentityResponseDto[]> {
    return api.get<GenderIdentityResponseDto[]>(
      "/users/lookups/gender-identities",
      undefined,
      {
        cache: "force-cache",
        tags: withCommonLookupTags([cacheTags.lookup.genderIdentities]),
      },
    );
  },

  async getSexualOrientations(): Promise<SexualOrientationResponseDto[]> {
    return api.get<SexualOrientationResponseDto[]>(
      "/users/lookups/sexual-orientations",
      undefined,
      {
        cache: "force-cache",
        tags: withCommonLookupTags([cacheTags.lookup.sexualOrientations]),
      },
    );
  },

  async getEducationalLevels(): Promise<EducationalLevelResponseDto[]> {
    return api.get<EducationalLevelResponseDto[]>(
      "/users/lookups/educational-levels",
      undefined,
      {
        cache: "force-cache",
        tags: withCommonLookupTags([cacheTags.lookup.educationalLevels]),
      },
    );
  },
};
