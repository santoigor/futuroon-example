import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export const userService = {
  async create(data: {
    name: string;
    email: string;
    roles: string[];
  }): Promise<InviteResponse> {
    return api.post<InviteResponse, CreateUserInput>("/users/invite", {
      name: data.name,
      email: data.email,
      roles: data.roles,
    });
  },

  async getPending(): Promise<User[]> {
    return api.get<User[]>("/users/pending", undefined, {
      cache: "force-cache",
      tags: [cacheTags.users.pending],
    });
  },

  async list(): Promise<User[]> {
    return api.get<User[]>(`/users`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.users.list],
    });
  },

  async getById(id: string): Promise<User> {
    return api.get<User>(`/users/${id}`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.users.byId(id)],
    });
  },

  async getVolunteers(
    params?: SearchParams,
  ): Promise<PaginatedResponse<User> | User[]> {
    return api.get<PaginatedResponse<User> | User[]>(
      "/users/volunteers",
      params,
      {
        cache: "force-cache",
        tags: [cacheTags.volunteers.list],
      },
    );
  },

  async resetPassword(id: string): Promise<InviteResponse> {
    return api.post<InviteResponse, UserIdPayload>(
      `/users/volunteer/redefine-password`,
      {
        userId: id,
      },
    );
  },

  async delete(id: string): Promise<void> {
    return api.delete<void>(`/users/${id}`);
  },

  async updateStatus(id: string): Promise<User> {
    return api.patch<User>(`/users/${id}/status`);
  },

  async updateRoles(id: string, roles: string[]): Promise<User> {
    return api.patch<User, { roles: string[] }>(`/users/${id}/roles`, {
      roles,
    });
  },
};
