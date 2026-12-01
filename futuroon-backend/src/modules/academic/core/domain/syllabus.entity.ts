import { Lesson } from './lesson.entity';
import { Assessment } from './assessment.entity';

export interface SyllabusProps {
  id?: string;
  title: string;
  description?: string;
  totalHours: number;
  objectives: string[];
  courseId: number | bigint;
  createdAt?: Date;
  updatedAt?: Date;
  lessons?: Lesson[];
  assessments?: Assessment[];
}

export class Syllabus {
  id?: string;
  title: string;
  description?: string;
  totalHours: number;
  objectives: string[];
  courseId: number | bigint;
  createdAt?: Date;
  updatedAt?: Date;
  lessons: Lesson[];
  assessments: Assessment[];

  constructor(props: SyllabusProps) {
    this.id = props.id;
    this.title = props.title;
    this.description = props.description;
    this.totalHours = props.totalHours;
    this.objectives = props.objectives ?? [];
    this.courseId = props.courseId;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.lessons = props.lessons ?? [];
    this.assessments = props.assessments ?? [];
  }
}
