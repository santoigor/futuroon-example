export interface AddressProps {
  id?: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string | null;
  neighborhood: string;
  city: string;
  state: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Address {
  id?: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string | null;
  neighborhood: string;
  city: string;
  state: string;
  createdAt?: Date;
  updatedAt?: Date;

  constructor(props: AddressProps) {
    this.id = props.id;
    this.zipCode = props.zipCode;
    this.street = props.street;
    this.number = props.number;
    this.complement = props.complement;
    this.neighborhood = props.neighborhood;
    this.city = props.city;
    this.state = props.state;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }
}
