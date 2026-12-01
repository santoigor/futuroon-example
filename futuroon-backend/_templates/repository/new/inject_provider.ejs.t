---
inject: true
to: src/modules/<%= h.changeCase.lower(module) %>/infra/<%= h.changeCase.lower(module) %>.module.ts
before: \s*\/\/\s*Providers
skip_if: provide:\s*'I<%= h.changeCase.pascal(name) %>Repository'
---
    {
      provide: 'I<%= h.changeCase.pascal(name) %>Repository',
      useClass: Prisma<%= h.changeCase.pascal(name) %>Repository,
    },