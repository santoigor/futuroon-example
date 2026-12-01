---
inject: true
to: src/app.module.ts
prepend: true
---
import { <%= h.changeCase.pascal(name) %>Module } from './modules/<%= h.changeCase.lower(name) %>/infra/<%= h.changeCase.lower(name) %>.module';