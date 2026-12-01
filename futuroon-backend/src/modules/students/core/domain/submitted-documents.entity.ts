export class SubmittedDocuments {
  id?: bigint;
  identityCard: boolean;
  proofOfResidence: boolean;
  proofOfSchooling: boolean;
  other?: string;

  constructor(props: Partial<SubmittedDocuments>) {
    Object.assign(this, props);
  }
}
