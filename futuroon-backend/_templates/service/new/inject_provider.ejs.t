---
inject: true
to: src/modules/<%= h.changeCase.lower(module) %>/infra/<%= h.changeCase.lower(module) %>.module.ts
before: \s*\/\/\s*Providers
skip_if: <%= h.changeCase.pascal(name) %>Service,
---
    <%= h.changeCase.pascal(name) %>Service,