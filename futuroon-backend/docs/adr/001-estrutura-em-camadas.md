# ADR-001: Arquitetura Hexagonal Modular (Flat)

- **Data:** 2026-01-04
- **Decisores:** Patrick Xavier, Igor

## Contexto

O projeto requer alto desacoplamento para permitir evolução tecnológica (troca de banco, frameworks), mas deve evitar a complexidade cognitiva de agrupar módulos por Contextos Delimitados (DDD Estratégico). A navegação deve ser direta.

## Decisão

Adotaremos uma **Arquitetura Hexagonal Modular Plana**.
Cada funcionalidade principal terá seu próprio diretório em `src/modules/`, sem subgrupos.

### Estrutura Interna do Módulo

Cada módulo deve implementar estritamente 3 camadas:

1.  **api/** (Camada de Entrada / Primary Adapters)
    - Responsável por receber requisições (Controllers, DTOs).

2.  **core/** (O Hexágono / Domínio Puro)
    - **domain/**: Entidades e regras de negócio puras.
    - **ports/**: Interfaces (contratos) para Repositórios e Gateways externos.
    - **application/**: Casos de Uso (Services) que orquestram a lógica usando as Portas.
    - _Restrição:_ Proibido importar frameworks (NestJS, Prisma) ou bibliotecas de infraestrutura aqui.

3.  **infra/** (Camada de Saída / Secondary Adapters)
    - **database/**: Implementação concreta dos Repositórios (Prisma/TypeORM).
    - **adapters/**: Implementações de serviços externos.
    - **.module.ts**: Configuração de Injeção de Dependência do NestJS.

## Exemplo de Fluxo

`Controller (API)` -> chama -> `Service (Core)` -> chama -> `Interface (Core)` <- implementada por <- `Repository (Infra)`
