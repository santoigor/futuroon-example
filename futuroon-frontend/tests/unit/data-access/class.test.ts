import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTagMock = vi.hoisted(() => vi.fn());
const revalidatePathMock = vi.hoisted(() => vi.fn());
const deleteClassMock = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({
  revalidateTag: revalidateTagMock,
  revalidatePath: revalidatePathMock,
}));

vi.mock("server-only", () => ({}));

vi.mock("@/services/classes-service", () => ({
  classesService: {
    deleteClass: deleteClassMock,
    enrollInClass: vi.fn(),
    create: vi.fn(),
    edit: vi.fn(),
    updateStatus: vi.fn(),
    list: vi.fn(),
    getRecent: vi.fn(),
    getById: vi.fn(),
    getStudents: vi.fn(),
    lookup: vi.fn(),
  },
}));

vi.mock("@/services/course-service", () => ({
  courseService: {
    lookup: vi.fn(),
    create: vi.fn(),
  },
}));

import { deleteClass } from "@/data-access/class";
import { ApiError } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

describe("data-access/class", () => {
  beforeEach(() => {
    revalidateTagMock.mockClear();
    revalidatePathMock.mockClear();
    deleteClassMock.mockReset();
  });

  it("exclui a turma e invalida os caches relacionados", async () => {
    deleteClassMock.mockResolvedValue(undefined);

    const result = await deleteClass("class-1");

    expect(deleteClassMock).toHaveBeenCalledWith("class-1", false);
    expect(result).toEqual({ success: true, data: { deleted: true } });

    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.classes.list,
      "max",
    );
    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.classes.byId("class-1"),
      "max",
    );
    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.classes.students("class-1"),
      "max",
    );
    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.instructors.classes,
      "max",
    );
    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.students.list,
      "max",
    );
    expect(revalidatePathMock).toHaveBeenCalledWith(
      "/painel/coordenador/turmas",
    );
  });

  it("encaminha a confirmação quando o backend responde 409", async () => {
    deleteClassMock.mockRejectedValue(
      new ApiError("Esta turma possui 3 diários de classe.", undefined, 409),
    );

    const result = await deleteClass("class-1");

    expect(result).toEqual({
      success: true,
      data: {
        deleted: false,
        confirmationMessage: "Esta turma possui 3 diários de classe.",
      },
    });
    expect(revalidateTagMock).not.toHaveBeenCalled();
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  it("repassa a confirmação para o serviço na segunda tentativa", async () => {
    deleteClassMock.mockResolvedValue(undefined);

    await deleteClass("class-1", true);

    expect(deleteClassMock).toHaveBeenCalledWith("class-1", true);
  });

  it("trata erro que não é 409 como falha e não invalida cache", async () => {
    deleteClassMock.mockRejectedValue(
      new ApiError("Turma não encontrada", undefined, 404),
    );

    const result = await deleteClass("class-1");

    expect(result).toEqual({
      success: false,
      message: "Turma não encontrada",
    });
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });
});
