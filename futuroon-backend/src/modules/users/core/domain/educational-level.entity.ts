export interface EducationalLevelProps {
  id?: number;
  level: string;
}

export class EducationalLevel {
  id?: number;
  level: string;

  constructor(props: EducationalLevelProps) {
    Object.assign(this, props);
  }
}
