import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export interface Permission {
  id: number;
  module: string;
  description: string;
}

export const permissionsService = {
  async list(): Promise<Permission[]> {
    return api.get<Permission[]>("/permissions", undefined, {
      cache: "force-cache",
      tags: [cacheTags.permissions.list],
    });
  },
};
