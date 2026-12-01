---
to: src/modules/<%= h.changeCase.lower(module) %>/core/application/<%= h.changeCase.param(name) %>.service.ts
---
import { Injectable, Inject } from '@nestjs/common';
import { <%= h.changeCase.pascal(entity) %> } from '../domain/<%= h.changeCase.param(entity) %>.entity';
import type { I<%= h.changeCase.pascal(entity) %>Repository } from '../ports/<%= h.changeCase.param(entity) %>-repository.port';

@Injectable()
export class <%= h.changeCase.pascal(name) %>Service {
  constructor(
    @Inject('I<%= h.changeCase.pascal(entity) %>Repository')
    private readonly <%= h.changeCase.camel(entity) %>Repo: I<%= h.changeCase.pascal(entity) %>Repository,
  ) {}

  async execute(): Promise<boolean> {
    return true;
  }
}