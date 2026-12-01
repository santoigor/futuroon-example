export interface EnrollmentProps {
  id?: string;
  studentId: string;
  classId: string;
  enrolledAt?: Date;
  status: string;
}

export class Enrollment {
  id?: string;
  studentId: string;
  classId: string;
  enrolledAt?: Date;
  status: string;

  constructor(props: EnrollmentProps) {
    this.id = props.id;
    this.studentId = props.studentId;
    this.classId = props.classId;
    this.enrolledAt = props.enrolledAt;
    this.status = props.status;
  }
}
