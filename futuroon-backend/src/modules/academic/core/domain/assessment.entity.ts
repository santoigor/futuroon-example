import { AssessmentType } from './enums/assessment-type.enum';

export interface AssessmentProps {
  id?: string;
  title: string;
  weight: number;
  type: AssessmentType;
  syllabusId?: string;
}

export class Assessment {
  id?: string;
  title: string;
  weight: number;
  type: AssessmentType;
  syllabusId?: string;

  constructor(props: AssessmentProps) {
    this.id = props.id;
    this.title = props.title;
    this.weight = props.weight;
    this.type = props.type;
    this.syllabusId = props.syllabusId;
  }
}
