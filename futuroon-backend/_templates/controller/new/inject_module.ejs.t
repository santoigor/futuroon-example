---
inject: true
to: src/modules/<%= h.changeCase.lower(module) %>/infra/<%= h.changeCase.lower(module) %>.module.ts
prepend: true
---
import { <%= h.changeCase.pascal(name) %>Controller } from '../api/<%= h.changeCase.param(name) %>.controller';