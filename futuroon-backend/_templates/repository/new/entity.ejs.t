---
to: src/modules/<%= h.changeCase.lower(module) %>/core/domain/<%= h.changeCase.param(name) %>.entity.ts
---
export class <%= h.changeCase.pascal(name) %> {
  id: bigint;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    props: Omit<<%= h.changeCase.pascal(name) %>, 'id' | 'createdAt' | 'updatedAt'>,
    id: bigint,
  ) {
    Object.assign(this, props);
    this.id = id;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}
