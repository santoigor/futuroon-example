---
to: src/modules/<%= h.changeCase.lower(name) %>/api/dtos/.gitkeep
sh: mkdir -p src/modules/<%= h.changeCase.lower(name) %>/api/dtos src/modules/<%= h.changeCase.lower(name) %>/core/application src/modules/<%= h.changeCase.lower(name) %>/core/domain src/modules/<%= h.changeCase.lower(name) %>/core/ports src/modules/<%= h.changeCase.lower(name) %>/infra/adapters src/modules/<%= h.changeCase.lower(name) %>/infra/database
---