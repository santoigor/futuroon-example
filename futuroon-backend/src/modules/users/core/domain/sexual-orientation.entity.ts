export interface SexualOrientationProps {
  id: number;
  name: string;
}

export class SexualOrientation {
  id: number;
  name: string;

  constructor(props: SexualOrientationProps) {
    this.id = props.id;
    this.name = props.name;
  }
}
