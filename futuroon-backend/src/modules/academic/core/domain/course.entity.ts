export interface CourseProps {
  id?: number | bigint;
  name: string;
  tags?: CourseTag[];
}

export class Course {
  id?: number | bigint;
  name: string;
  tags: CourseTag[];

  constructor(props: CourseProps) {
    this.id = props.id;
    this.name = props.name;
    this.tags = props.tags ?? [];
  }
}

// forward type for tags
export interface CourseTag {
  id?: number | bigint;
  name: string;
}
