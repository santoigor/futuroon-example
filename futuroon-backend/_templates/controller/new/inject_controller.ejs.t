---
inject: true
to: src/modules/<%= h.changeCase.lower(module) %>/infra/<%= h.changeCase.lower(module) %>.module.ts
before: \s*\/\/\s*Controllers
skip_if: <%= h.changeCase.pascal(name) %>Controller,
---
    <%= h.changeCase.pascal(name) %>Controller,