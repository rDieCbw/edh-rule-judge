# Regime local vs global: Turing-completude e o juiz

## O que “Turing-completo” significa aqui

O Comprehensive Rules (CR) é um **grafo direcionado** de regras numeradas (partes, referências cruzadas, exceções, camadas 613). Sob as regras formais, existem estados legais cuja estratégia vencedora **não é computável** — nenhum algoritmo garante resposta em tempo finito para *qualquer* pergunta.

Isso **não** implica carregar o livro inteiro. A maioria das perguntas de juiz é **local**: o fecho transitivo a partir de poucas sementes (ex.: `702.7`, `702.2`, `510.4`) resolve o caso com precisão.

## Dois regimes

| Regime | Quando | Comportamento do juiz |
|--------|--------|------------------------|
| **local** | Auditor `complete` / `budget_pruned` / `genuine_gap` ainda recuperável | Resposta grounded nos `ruleRef` do fecho; `llm_decision_reasoning.detail.regime = local` (também em `llm_generate_answer`) |
| **global** | Auditor `undecidable` por `complexity_class` (famílias CR 706/613/614 juntas) ou gaps semânticos irrecuperáveis após `maxRounds` | Verdict condicional + seção **Limites da resposta**; `regime = global` |

`budgetHit` sozinho **não** promove para global: o expand poda o `ruleSet` e o auditor registra `reason=budget_pruned` com `regime=local`.

## Pipeline (observável no Flow Trace)

1. `entity_extract` → `entity_resolution` (frases descritivas ≠ nomes de carta)
2. Research glossary-first
3. `rag_retrieve` (entrada híbrida; **não removido**)
4. `graph_expand` — BFS com política por tipo de nó/granularidade; poda se `budgetHit`
5. `auditor` (fase `reasoning`) — cobertura determinística; re-expand só se `coverage === 'gaps'`
6. Plano de interpretação (ordem de resolução) → `system_prompt` (fecho único) → se auditor `complete`, `llm_generate_answer` (`stream: true`, Markdown); senão `llm_decision_reasoning` (cap) / `tool_call`* → `llm_generate_answer`

O LLM **nunca** recebe o CR inteiro: só passages RAG + textos do fecho truncados. `get_card_by_name` só entra em tools de resposta quando há `cardNamesForLookup` (intencional).

## Versão

`rag_status.detail.version` e `graph_expand.detail.crVersion` devem coincidir (artefato `graph.json` / API `/api/rules/comprehensive/graph`).

## Como ler o orçamento

- `budgetHit: false` + `auditor.coverage: complete` + `reason: complete` → regime local
- `budgetHit: true` + `pruned: true` + `reason: budget_pruned` → regime **local** (fecho podado)
- `reason: complexity_class` / `coverage: undecidable` → regime global
- Trilha: `graph_expand.detail.expansionTrail`
