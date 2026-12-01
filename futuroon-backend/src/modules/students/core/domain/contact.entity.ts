export class Contact {
  id?: bigint;
  name: string;
  relationship?: string;
  phone?: string;
  type?: string;

  constructor(props: Partial<Contact>) {
    Object.assign(this, props);
  }
}
