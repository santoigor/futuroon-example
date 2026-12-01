export interface GenderIdentityProps {
  id: number;
  name: string;
}

export class GenderIdentity {
  id: number;
  name: string;

  constructor(props: GenderIdentityProps) {
    this.id = props.id;
    this.name = props.name;
  }
}
