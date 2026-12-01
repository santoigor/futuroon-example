import { LessonType } from './enums/lesson-type.enum';

export interface LessonProps {
  id?: string;
  title: string;
  description?: string;
  duration: number;
  order: number;
  type: LessonType;
  syllabusId?: string;
}

export class Lesson {
  id?: string;
  title: string;
  description?: string;
  duration: number;
  order: number;
  type: LessonType;
  syllabusId?: string;

  constructor(props: LessonProps) {
    this.id = props.id;
    this.title = props.title;
    this.description = props.description;
    this.duration = props.duration;
    this.order = props.order;
    this.type = props.type;
    this.syllabusId = props.syllabusId;
  }
}
