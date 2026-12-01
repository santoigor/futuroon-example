import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import { ClassStatus } from '@/modules/academic/core/domain/enums/class-status.enum';
import { AttendanceStatus } from '../../core/domain/enums/attendance-status.enum';
import {
  AssessmentOwnershipResult,
  CreateStudentGradeInput,
  CreateStudentGradeResult,
  CreateClassAssessmentInput,
  CreateClassAssessmentResult,
  CreateClassJournalInput,
  CreateClassJournalResult,
  CreatePedagogicalNoteInput,
  CreatePedagogicalNoteResult,
  IInstructorRepository,
  InstructorAssessmentGradeListItem,
  InstructorClassAssessmentListItem,
  InstructorClassJournalDetailsResult,
  InstructorClassJournalListItem,
  InstructorClassDetailsResult,
  InstructorClassListItem,
  InstructorDashboardResult,
  StudentAcademicProfileResult,
} from '../../core/ports/instructor-repository.port';

@Injectable()
export class PrismaInstructorRepository implements IInstructorRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private isPrismaErrorWithCode(error: unknown, code: string): boolean {
    if (typeof error !== 'object' || error === null) {
      return false;
    }

    const maybePrismaError = error as { code?: unknown };
    return maybePrismaError.code === code;
  }

  async getDashboard(
    instructorId?: string,
  ): Promise<InstructorDashboardResult> {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const nextMonthStart = new Date(monthStart);
    nextMonthStart.setMonth(nextMonthStart.getMonth() + 1);

    const activeClasses = await this.client.class.count({
      where: {
        ...(instructorId ? { instructorId } : {}),
        status: ClassStatus.EM_ANDAMENTO,
      },
    });

    const totalStudents = await this.client.enrollment.count({
      where: {
        class: instructorId ? { instructorId } : {},
      },
    });

    const journalsThisMonth = await this.client.classJournal.count({
      where: {
        ...(instructorId ? { instructorId } : {}),
        date: {
          gte: monthStart,
          lt: nextMonthStart,
        },
      },
    });

    const attendanceRows = await this.client.attendance.findMany({
      where: {
        classJournal: {
          ...(instructorId ? { instructorId } : {}),
          date: {
            gte: monthStart,
            lt: nextMonthStart,
          },
        },
      },
      select: {
        status: true,
      },
    });

    const totalAttendance = attendanceRows.length;
    const attended = attendanceRows.filter(
      (item) => item.status !== 'AUSENTE',
    ).length;

    const averageAttendance =
      totalAttendance === 0
        ? 0
        : Number(((attended / totalAttendance) * 100).toFixed(1));

    return {
      activeClasses,
      totalStudents,
      journalsThisMonth,
      averageAttendance,
    };
  }

  async listClassJournals(
    classId: string,
    instructorId: string | undefined,
  ): Promise<InstructorClassJournalListItem[]> {
    const journals = await this.client.classJournal.findMany({
      where: {
        classId,
        ...(instructorId ? { instructorId } : {}),
      },
      include: {
        class: {
          select: {
            id: true,
            code: true,
          },
        },
        lesson: {
          select: {
            id: true,
            title: true,
          },
        },
        _count: {
          select: {
            attendances: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    return journals.map((journal) => ({
      id: journal.id,
      classId: journal.classId,
      classCode: journal.class.code,
      lessonId: journal.lessonId,
      lessonTitle: journal.lesson.title,
      instructorId: journal.instructorId,
      date: journal.date,
      type: journal.type,
      summary: journal.summary,
      attendancesCount: journal._count.attendances,
      createdAt: journal.createdAt,
    }));
  }

  async listClassAssessments(
    classId: string,
    instructorId: string | undefined,
  ): Promise<InstructorClassAssessmentListItem[]> {
    const assessments = await this.client.classAssessment.findMany({
      where: {
        classId,
        ...(instructorId ? { class: { instructorId } } : {}),
      },
      include: {
        _count: {
          select: {
            studentGrades: true,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    return assessments.map((assessment) => ({
      id: assessment.id,
      classId: assessment.classId,
      title: assessment.title,
      type: assessment.type,
      date: assessment.date,
      weight: assessment.weight,
      description: assessment.description ?? undefined,
      studentGradesCount: assessment._count.studentGrades,
      createdAt: assessment.createdAt,
    }));
  }

  async listClasses(
    instructorId: string | undefined,
    status?: ClassStatus,
  ): Promise<InstructorClassListItem[]> {
    const classes = await this.client.class.findMany({
      where: {
        ...(instructorId ? { instructorId } : {}),
        ...(status ? { status } : {}),
      },
      include: {
        syllabus: {
          include: {
            lessons: {
              select: { id: true },
            },
          },
        },
        journals: {
          select: {
            lessonId: true,
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    });

    return classes.map((item) => {
      const taughtLessons = new Set(
        item.journals.map((journal) => journal.lessonId),
      ).size;

      return {
        id: item.id,
        code: item.code,
        status: item.status,
        startDate: item.startDate,
        endDate: item.endDate,
        syllabusTitle: item.syllabus.title,
        totalLessons: item.syllabus.lessons.length,
        taughtLessons,
      };
    });
  }

  async getClassDetails(
    classId: string,
    instructorId: string | undefined,
  ): Promise<InstructorClassDetailsResult | null> {
    const item = await this.client.class.findFirst({
      where: {
        id: classId,
        ...(instructorId ? { instructorId } : {}),
      },
      include: {
        syllabus: {
          include: {
            lessons: {
              orderBy: {
                order: 'asc',
              },
            },
          },
        },
        journals: {
          select: {
            lessonId: true,
          },
        },
        enrollments: {
          include: {
            student: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            attendances: {
              where: {
                status: AttendanceStatus.AUSENTE,
              },
              select: {
                id: true,
              },
            },
            studentGrades: {
              select: {
                score: true,
              },
            },
          },
          orderBy: {
            enrolledAt: 'asc',
          },
        },
      },
    });

    if (!item) {
      return null;
    }

    const taughtLessonIds = new Set(
      item.journals.map((journal) => journal.lessonId),
    );
    const taughtCountByLessonId = new Map<string, number>();
    for (const journal of item.journals) {
      const currentCount = taughtCountByLessonId.get(journal.lessonId) ?? 0;
      taughtCountByLessonId.set(journal.lessonId, currentCount + 1);
    }

    return {
      id: item.id,
      code: item.code,
      status: item.status,
      startDate: item.startDate,
      endDate: item.endDate,
      syllabusId: item.syllabusId,
      syllabusTitle: item.syllabus.title,
      totalLessons: item.syllabus.lessons.length,
      taughtLessons: taughtLessonIds.size,
      lessons: item.syllabus.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        order: lesson.order,
        isTaught: taughtLessonIds.has(lesson.id),
        taughtCount: taughtCountByLessonId.get(lesson.id) ?? 0,
      })),
      students: item.enrollments.map((enrollment) => ({
        enrollmentId: enrollment.id,
        studentId: enrollment.student.id,
        studentName: enrollment.student.name ?? 'Sem nome',
        studentEmail: enrollment.student.email ?? undefined,
        absences: enrollment.attendances.length,
        averageGrade:
          enrollment.studentGrades.length === 0
            ? 0
            : Number(
                (
                  enrollment.studentGrades.reduce(
                    (acc, grade) => acc + grade.score,
                    0,
                  ) / enrollment.studentGrades.length
                ).toFixed(2),
              ),
      })),
    };
  }

  async createClassJournal(
    input: CreateClassJournalInput,
  ): Promise<CreateClassJournalResult> {
    try {
      const created = await this.client.classJournal.create({
        data: {
          classId: input.classId,
          lessonId: input.lessonId,
          instructorId: input.instructorId,
          date: input.date,
          type: input.type,
          content: input.content,
          summary: input.summary,
          observations: input.observations,
          attendances: {
            createMany: {
              data: input.attendances.map((attendance) => ({
                enrollmentId: attendance.enrollmentId,
                status: attendance.status,
                justification: attendance.justification,
              })),
            },
          },
        },
        include: {
          _count: {
            select: {
              attendances: true,
            },
          },
        },
      });

      return {
        id: created.id,
        classId: created.classId,
        lessonId: created.lessonId,
        instructorId: created.instructorId,
        date: created.date,
        type: created.type,
        content: created.content,
        summary: created.summary,
        observations: created.observations ?? undefined,
        attendancesCount: created._count.attendances,
        createdAt: created.createdAt,
      };
    } catch (error) {
      if (this.isPrismaErrorWithCode(error, 'P2003')) {
        throw new NotFoundException(
          'Não foi possível criar diário: vínculo com turma, aula ou matrícula inválido.',
        );
      }

      if (this.isPrismaErrorWithCode(error, 'P2002')) {
        throw new BadRequestException(
          'Já existe registro de presença para a combinação informada.',
        );
      }

      throw error;
    }
  }

  async getClassJournal(
    journalId: string,
    instructorId?: string,
  ): Promise<InstructorClassJournalDetailsResult | null> {
    const journal = await this.client.classJournal.findFirst({
      where: {
        id: journalId,
        ...(instructorId ? { instructorId } : {}),
      },
      include: {
        class: {
          select: {
            id: true,
            code: true,
          },
        },
        lesson: {
          select: {
            id: true,
            title: true,
          },
        },
        attendances: {
          orderBy: {
            createdAt: 'asc',
          },
          include: {
            enrollment: {
              select: {
                id: true,
                student: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!journal) {
      return null;
    }

    return {
      id: journal.id,
      classId: journal.classId,
      classCode: journal.class.code,
      lessonId: journal.lessonId,
      lessonTitle: journal.lesson.title,
      instructorId: journal.instructorId,
      date: journal.date,
      type: journal.type,
      content: journal.content,
      summary: journal.summary,
      observations: journal.observations ?? undefined,
      attendancesCount: journal.attendances.length,
      createdAt: journal.createdAt,
      updatedAt: journal.updatedAt,
      attendances: journal.attendances.map((attendance) => ({
        attendanceId: attendance.id,
        enrollmentId: attendance.enrollmentId,
        studentId: attendance.enrollment.student.id,
        studentName: attendance.enrollment.student.name ?? 'Sem nome',
        studentEmail: attendance.enrollment.student.email ?? undefined,
        status: attendance.status,
        justification: attendance.justification ?? undefined,
      })),
    };
  }

  async createClassAssessment(
    input: CreateClassAssessmentInput,
  ): Promise<CreateClassAssessmentResult> {
    try {
      const created = await this.client.classAssessment.create({
        data: {
          classId: input.classId,
          title: input.title,
          type: input.type,
          date: input.date,
          weight: input.weight,
          description: input.description,
        },
      });

      return {
        id: created.id,
        classId: created.classId,
        title: created.title,
        type: created.type,
        date: created.date,
        weight: created.weight,
        description: created.description ?? undefined,
        createdAt: created.createdAt,
      };
    } catch (error) {
      if (this.isPrismaErrorWithCode(error, 'P2003')) {
        throw new NotFoundException('Turma não encontrada para avaliação.');
      }

      throw error;
    }
  }

  async listAssessmentGrades(
    assessmentId: string,
    instructorId: string | undefined,
  ): Promise<InstructorAssessmentGradeListItem[]> {
    const grades = await this.client.studentGrade.findMany({
      where: {
        classAssessmentId: assessmentId,
        ...(instructorId
          ? {
              classAssessment: {
                class: {
                  instructorId,
                },
              },
            }
          : {}),
      },
      include: {
        enrollment: {
          include: {
            student: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        enrollment: {
          student: {
            name: 'asc',
          },
        },
      },
    });

    return grades.map((grade) => ({
      id: grade.id,
      classAssessmentId: grade.classAssessmentId,
      enrollmentId: grade.enrollmentId,
      studentId: grade.enrollment.student.id,
      studentName: grade.enrollment.student.name ?? 'Sem nome',
      studentEmail: grade.enrollment.student.email ?? undefined,
      score: grade.score,
      feedback: grade.feedback ?? undefined,
      createdAt: grade.createdAt,
    }));
  }

  async getStudentAcademicProfile(
    studentId: string,
  ): Promise<StudentAcademicProfileResult | null> {
    const student = await this.client.student.findUnique({
      where: { id: studentId },
      include: {
        enrollments: {
          include: {
            class: {
              select: {
                id: true,
                code: true,
                status: true,
              },
            },
            attendances: {
              include: {
                classJournal: {
                  select: {
                    id: true,
                    date: true,
                    lesson: {
                      select: {
                        id: true,
                        title: true,
                      },
                    },
                  },
                },
              },
              orderBy: {
                classJournal: {
                  date: 'desc',
                },
              },
            },
            studentGrades: {
              include: {
                classAssessment: {
                  select: {
                    id: true,
                    title: true,
                    type: true,
                    date: true,
                    weight: true,
                  },
                },
              },
              orderBy: {
                createdAt: 'desc',
              },
            },
          },
        },
        contacts: {
          include: {
            contact: true,
          },
        },
        personalInformation: {
          include: {
            address: true,
            genderIdentity: {
              select: {
                name: true,
              },
            },
            ethnicity: {
              select: {
                name: true,
              },
            },
          },
        },
        notes: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
              },
            },
            class: {
              select: {
                id: true,
                code: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!student) {
      return null;
    }

    const enrolledAt = student.enrollments.reduce<Date | undefined>(
      (earliest, enrollment) => {
        if (!earliest || enrollment.enrolledAt < earliest) {
          return enrollment.enrolledAt;
        }

        return earliest;
      },
      undefined,
    );

    return {
      studentId: student.id,
      studentName: student.name ?? 'Sem nome',
      enrolledAt,
      email: student.email ?? undefined,
      phone: student.phone ?? undefined,
      allergies: student.allergies ?? undefined,
      contacts: student.contacts.map((studentContact) => ({
        id: studentContact.contact.id,
        name: studentContact.contact.name,
        relationship: studentContact.contact.relationship ?? undefined,
        phone: studentContact.contact.phone ?? undefined,
        type: studentContact.contact.type ?? undefined,
      })),
      classes: student.enrollments.map((enrollment) => ({
        classId: enrollment.class.id,
        classCode: enrollment.class.code,
        classStatus: enrollment.class.status,
        attendances: enrollment.attendances.map((attendance) => ({
          attendanceId: attendance.id,
          classId: enrollment.class.id,
          classCode: enrollment.class.code,
          classJournalId: attendance.classJournal.id,
          lessonId: attendance.classJournal.lesson.id,
          lessonTitle: attendance.classJournal.lesson.title,
          date: attendance.classJournal.date,
          status: attendance.status,
          justification: attendance.justification ?? undefined,
        })),
      })),
      grades: student.enrollments.flatMap((enrollment) =>
        enrollment.studentGrades.map((grade) => ({
          studentGradeId: grade.id,
          classId: enrollment.class.id,
          classCode: enrollment.class.code,
          classAssessmentId: grade.classAssessment.id,
          assessmentTitle: grade.classAssessment.title,
          assessmentType: grade.classAssessment.type,
          assessmentDate: grade.classAssessment.date,
          weight: grade.classAssessment.weight,
          score: grade.score,
          feedback: grade.feedback ?? undefined,
        })),
      ),
      notes: student.notes.map((note) => ({
        id: note.id,
        type: note.type,
        title: note.title,
        observation: note.observation,
        classId: note.classId ?? undefined,
        classCode: note.class?.code,
        authorId: note.author.id,
        authorName: note.author.name ?? undefined,
        createdAt: note.createdAt,
      })),
      personalInformation: student.personalInformation
        ? {
            cpf: student.personalInformation.cpf,
            birthDate: student.personalInformation.birthDate ?? undefined,
            gender: student.personalInformation.genderIdentity?.name,
            ethnicity: student.personalInformation.ethnicity?.name,
            address: student.personalInformation.address
              ? {
                  zipCode: student.personalInformation.address.zipCode,
                  street: student.personalInformation.address.street,
                  number: student.personalInformation.address.number,
                  complement:
                    student.personalInformation.address.complement ?? undefined,
                  neighborhood:
                    student.personalInformation.address.neighborhood,
                  city: student.personalInformation.address.city,
                  state: student.personalInformation.address.state,
                }
              : undefined,
          }
        : undefined,
    };
  }

  async createPedagogicalNote(
    input: CreatePedagogicalNoteInput,
  ): Promise<CreatePedagogicalNoteResult> {
    try {
      const created = await this.client.pedagogicalNote.create({
        data: {
          studentId: input.studentId,
          authorId: input.authorId,
          classId: input.classId,
          type: input.type,
          title: input.title,
          observation: input.observation,
        },
      });

      return {
        id: created.id,
        studentId: created.studentId,
        authorId: created.authorId,
        classId: created.classId ?? undefined,
        type: created.type,
        title: created.title,
        observation: created.observation,
        createdAt: created.createdAt,
      };
    } catch (error) {
      if (this.isPrismaErrorWithCode(error, 'P2003')) {
        throw new NotFoundException(
          'Não foi possível criar anotação para os vínculos informados.',
        );
      }

      throw error;
    }
  }

  async findAssessmentOwnership(
    assessmentId: string,
  ): Promise<AssessmentOwnershipResult | null> {
    const assessment = await this.client.classAssessment.findUnique({
      where: { id: assessmentId },
      select: {
        id: true,
        classId: true,
      },
    });

    if (!assessment) {
      return null;
    }

    return {
      id: assessment.id,
      classId: assessment.classId,
    };
  }

  async createStudentGrades(
    assessmentId: string,
    grades: CreateStudentGradeInput[],
  ): Promise<CreateStudentGradeResult[]> {
    const created = await Promise.all(
      grades.map((grade) =>
        this.client.studentGrade.upsert({
          where: {
            classAssessmentId_enrollmentId: {
              classAssessmentId: assessmentId,
              enrollmentId: grade.enrollmentId,
            },
          },
          create: {
            classAssessmentId: assessmentId,
            enrollmentId: grade.enrollmentId,
            score: grade.score,
            feedback: grade.feedback,
          },
          update: {
            score: grade.score,
            feedback: grade.feedback,
          },
        }),
      ),
    );

    return created.map((item) => ({
      id: item.id,
      classAssessmentId: item.classAssessmentId,
      enrollmentId: item.enrollmentId,
      score: item.score,
      feedback: item.feedback ?? undefined,
      createdAt: item.createdAt,
    }));
  }
}
