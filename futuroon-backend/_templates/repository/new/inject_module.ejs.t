---
inject: true
to: src/modules/<%= h.changeCase.lower(module) %>/infra/<%= h.changeCase.lower(module) %>.module.ts
prepend: true
---
import { Prisma<%= h.changeCase.pascal(name) %>Repository } from './database/prisma-<%= h.changeCase.param(name) %>-repository.adapter';