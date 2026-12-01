---
to: src/modules/<%= h.changeCase.lower(module) %>/infra/database/prisma-<%= h.changeCase.param(name) %>-repository.adapter.ts
---
import { Injectable } from '@nestjs/common';
import { I<%= h.changeCase.pascal(name) %>Repository } from '../../core/ports/<%= h.changeCase.param(name) %>-repository.port';
import { <%= h.changeCase.pascal(name) %> } from '../../core/domain/<%= h.changeCase.param(name) %>.entity';

@Injectable()
export class Prisma<%= h.changeCase.pascal(name) %>Repository implements I<%= h.changeCase.pascal(name) %>Repository {
}
