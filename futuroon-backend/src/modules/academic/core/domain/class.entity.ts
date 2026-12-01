import { ClassStatus } from './enums/class-status.enum';

export interface ClassProps {
  id?: string;
  code: string;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
  daysOfWeek: number[];
  room?: string;
  capacity: number;
  status: ClassStatus;
  instructorId: string;
  syllabusId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ClassLookup {
  id: string;
  code: string;
}

export class Class {
  id?: string;
  code: string;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
  daysOfWeek: number[];
  room?: string;
  capacity: number;
  status: ClassStatus;
  instructorId: string;
  syllabusId: string;
  createdAt?: Date;
  updatedAt?: Date;

  constructor(props: ClassProps) {
    this.id = props.id;
    this.code = props.code;
    this.startDate = props.startDate;
    this.endDate = props.endDate;
    this.startTime = props.startTime;
    this.endTime = props.endTime;
    this.daysOfWeek = props.daysOfWeek;
    this.room = props.room;
    this.capacity = props.capacity;
    this.status = props.status;
    this.instructorId = props.instructorId;
    this.syllabusId = props.syllabusId;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
