import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePathMock = vi.hoisted(() => vi.fn());
const revalidateTagMock = vi.hoisted(() => vi.fn());
const createCourseMock = vi.hoisted(() => vi.fn());
const courseLookupMock = vi.hoisted(() => vi.fn());
const syllabusCreateMock = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}));

vi.mock("server-only", () => ({}));

vi.mock("@/data-access/course", () => ({
  createCourse: createCourseMock,
}));

vi.mock("@/services/course-service", () => ({
  courseService: {
    lookup: courseLookupMock,
  },
}));

vi.mock("@/services/syllabus-service", () => ({
  syllabusService: {
    create: syllabusCreateMock,
    update: vi.fn(),
    getSyllabuses: vi.fn(),
    getSyllabusById: vi.fn(),
    getLookup: vi.fn(),
    deleteSyllabuses: vi.fn(),
    registerAssessment: vi.fn(),
  },
}));

import { registerSyllabuses } from "@/data-access/syllabus";
import { cacheTags } from "@/lib/constants/cache-tags";

describe("data-access/syllabus", () => {
  beforeEach(() => {
    revalidatePathMock.mockClear();
    revalidateTagMock.mockClear();
    createCourseMock.mockReset();
    courseLookupMock.mockReset();
    syllabusCreateMock.mockReset();
  });

  it("reaproveita curso existente quando o nome digitado já está cadastrado", async () => {
    courseLookupMock.mockResolvedValue([
      { id: 12, name: "Desenvolvimento Web" },
    ]);
    syllabusCreateMock.mockResolvedValue({ id: "syll-1" });

    const result = await registerSyllabuses({
      title: "Ementa Fullstack",
      description: "Conteúdo da ementa",
      totalHours: 40,
      courseName: " Desenvolvimento Web ",
      objectives: [{ value: "Aprender fundamentos" }],
      lessons: [
        {
          title: "Introdução",
          description: "Primeira aula",
          duration: 2,
          order: 1,
          type: "TEORICA",
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(createCourseMock).not.toHaveBeenCalled();
    expect(syllabusCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        courseId: 12,
        title: "Ementa Fullstack",
        objectives: ["Aprender fundamentos"],
      }),
    );
    expect(revalidateTagMock).toHaveBeenCalledWith(
      cacheTags.syllabuses.list,
      "max",
    );
    expect(revalidatePathMock).toHaveBeenCalledWith(
      "/painel/coordenador/ementas",
    );
  });

  it("cria curso apenas quando não existe correspondência cadastrada", async () => {
    courseLookupMock.mockResolvedValue([]);
    createCourseMock.mockResolvedValue({
      success: true,
      data: { id: 21 },
    });
    syllabusCreateMock.mockResolvedValue({ id: "syll-2" });

    const result = await registerSyllabuses({
      title: "Ementa Mobile",
      description: "Conteúdo da ementa",
      totalHours: 24,
      courseName: "Mobile Apps",
      objectives: [{ value: "Construir interfaces" }],
      lessons: [
        {
          title: "Boas práticas",
          description: "Primeira aula",
          duration: 3,
          order: 1,
          type: "TEORICA",
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(createCourseMock).toHaveBeenCalledWith({
      name: "Mobile Apps",
      tagIds: [],
    });
    expect(syllabusCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        courseId: 21,
      }),
    );
  });
});
