import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export const studentService = {
  async createInterested(data: Student): Promise<StudentResponseDto> {
    return api.post<StudentResponseDto, Student>("/students/interested", data);
  },

  async createInterestedBatch(
    data: InterestedStudentBatchRegistered,
  ): Promise<StudentResponseDto> {
    return api.post<StudentResponseDto, InterestedStudentBatchRegistered>(
      "/students/interested/batch",
      data,
    );
  },
  async list(params?: SearchParams): Promise<ListStudentsResponseDto> {
    return api.get<ListStudentsResponseDto>("/students", params, {
      cache: "force-cache",
      tags: [cacheTags.students.list],
    });
  },

  async lookup(): Promise<StudentLookup[]> {
    return api.get<StudentLookup[]>("/students/lookup", undefined, {
      cache: "force-cache",
      tags: [cacheTags.students.lookup],
    });
  },

  /**
   * Busca um aluno por ID
   * GET /students/{id}
   */
  async getById(id: string): Promise<StudentResponseDto> {
    return api.get<StudentResponseDto>(`/students/${id}`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.students.byId(id)],
    });
  },

  /**
   * Busca o perfil academico de um aluno por ID
   * GET /students/{id}/academic-profile
   */
  async getAcademicProfileById(
    id: string,
  ): Promise<StudentAcademicProfileResponseDto> {
    return api.get<StudentAcademicProfileResponseDto>(
      `/students/${id}/academic-profile`,
      undefined,
      {
        cache: "force-cache",
        tags: [
          cacheTags.students.academicProfile(id),
          cacheTags.students.byId(id),
        ],
      },
    );
  },

  /**
   * Cria uma anotacao para um aluno
   * POST /students/{id}/notes
   */
  async createNote(
    id: string,
    data: CreateStudentNoteDto,
  ): Promise<CreateStudentNoteResponseDto> {
    return api.post<CreateStudentNoteResponseDto, CreateStudentNoteDto>(
      `/students/${id}/notes`,
      data,
    );
  },

  /**
   * Atualiza um aluno
   * PUT /students/{id}
   */
  async update(
    id: string,
    data: UpdateStudentDto,
  ): Promise<StudentResponseDto> {
    return api.put<StudentResponseDto, UpdateStudentDto>(
      `/students/${id}`,
      data,
    );
  },

  async updateStatus(
    id: string,
    status: StudentStatus,
  ): Promise<StudentResponseDto> {
    return api.put<StudentResponseDto, Pick<UpdateStudentDto, "status">>(
      `/students/${id}`,
      { status },
    );
  },

  /**
   * Matricula um aluno em uma turma
   * POST /students/{id}/enroll
   */
  async enrollInterestedStudent(
    id: string,
    data: StudentPayload,
  ): Promise<StudentResponseDto> {
    return api.post<StudentResponseDto, StudentPayload>(
      `/students/${id}/enroll`,
      data,
    );
  },

  async enrollStudent(data: StudentPayload): Promise<StudentResponseDto> {
    return api.post<StudentResponseDto, StudentPayload>(
      `/students/enroll`,
      data,
    );
  },
};
