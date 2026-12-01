---
inject: true
to: src/app.module.ts
after: imports:\s*\[
---
    <%= h.changeCase.pascal(name) %>Module,