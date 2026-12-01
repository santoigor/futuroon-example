---
inject: true
to: src/modules/<%= h.changeCase.lower(module) %>/infra/<%= h.changeCase.lower(module) %>.module.ts
prepend: true
---
import { <%= h.changeCase.pascal(name) %>Service } from '../core/application/<%= h.changeCase.param(name) %>.service';