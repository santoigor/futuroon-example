---
to: src/modules/<%= h.changeCase.lower(name) %>/infra/<%= h.changeCase.lower(name) %>.module.ts
---
import { Module } from '@nestjs/common';

@Module({
  controllers: [
    // Controllers
  ],
  providers: [
    // Providers
  ],
})
export class <%= h.changeCase.pascal(name) %>Module {}
