# Instruções para agentes

Site estático (HTML, CSS, JS puros), sem build. Ver `README.md` para estrutura e como rodar.

## Padrão de trabalho (qualquer agente, qualquer modelo)

- Toda correção, melhoria ou função nova: Issue no GitHub antes de codar, branch própria e PR com `Closes #N`.
- Merge na branch de produção é deploy e só acontece com aval humano. Urgência com aval: Issue e PR em até 24h.
- Interface: dado assíncrono com skeleton, lazy loading e progresso; mudança de estado com entrada, saída e carregamento
  suaves; `prefers-reduced-motion` respeitado; conteúdo estático sem skeleton falso. Referência:
  https://github.com/kylezantos/design-motion-principles
- Sistema: Sentry sem dado pessoal, Biome, commitlint, Knip, testes unitários e de integração, Playwright nos fluxos
  críticos e Codecov. arch-contract em TypeScript; Stryker em módulo de dinheiro, autenticação e dado sensível;
  OpenTelemetry com backend de várias etapas.

## Regras deste repositório

- O texto em português mora no `index.html`; a tradução em inglês, no dicionário `en` de `js/script.js`. Texto novo entra nos dois.
- Nenhum conteúdo pode depender de JavaScript para aparecer. Estado inicial escondido só existe sob a classe `anim`, que o próprio `script.js` adiciona.
- Imagens em WebP, com `width` e `height`.
