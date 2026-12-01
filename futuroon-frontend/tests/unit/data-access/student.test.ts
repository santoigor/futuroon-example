import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTagMock = vi.hoisted(() => vi.fn());
const revalidatePathMock = vi.hoisted(() => vi.fn());

const listMock = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({
  revalidateTag: revalidateTagMock,
  revalidatePath: revalidatePathMock,
}));

vi.mock("server-only", () => ({}));

vi.mock("@/services/student-service", () => ({
  studentService: {
    list: listMock,
  },
}));

import { getInterestedStudents, getStudents } from "@/data-access/student";

const emptyPage = {
  data: [],
  page: 0,
  pageSize: 10,
  total: 0,
  totalPages: 0,
};

describe("data-access/student", () => {
  beforeEach(() => {
    listMock.mockReset();
    listMock.mockResolvedValue(emptyPage);
  });

  it("encaminha a busca por nome ou CPF na listagem de alunos", async () => {
    const result = await getStudents({ page: 0, search: "123.456.789-00" });

    expect(listMock).toHaveBeenCalledWith({
      page: 0,
      search: "123.456.789-00",
    });
    expect(result).toEqual({ success: true, data: emptyPage });
  });

  it("encaminha a busca mantendo o filtro de interessados", async () => {
    await getInterestedStudents({ page: 0, search: "Ana" });

    expect(listMock).toHaveBeenCalledWith({
      page: 0,
      search: "Ana",
      status: "INTERESSADO",
      orderBy: "createdAt",
      order: "desc",
    });
  });
});
