---
to: src/modules/<%= h.changeCase.lower(module) %>/core/ports/<%= h.changeCase.param(name) %>-repository.port.ts
---
import { <%= h.changeCase.pascal(name) %> } from '../domain/<%= h.changeCase.param(name) %>.entity';

export interface I<%= h.changeCase.pascal(name) %>Repository {
  
}
