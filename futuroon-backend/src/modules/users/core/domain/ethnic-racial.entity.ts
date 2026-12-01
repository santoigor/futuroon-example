export interface EthnicRacialProps {
  id: number;
  name: string;
  ethnicity?: string | null;
}

export class EthnicRacial {
  id: number;
  name: string;
  ethnicity?: string | null;

  constructor(props: EthnicRacialProps) {
    this.id = props.id;
    this.name = props.name;
    this.ethnicity = props.ethnicity;
  }
}
