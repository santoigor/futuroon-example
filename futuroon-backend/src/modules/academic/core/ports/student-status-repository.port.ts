export abstract class IStudentStatusRepository {
  abstract demoteStudentsWithoutEnrollments(
    studentIds: string[],
  ): Promise<number>;
}
