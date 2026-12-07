# Minhas Notas 🗒️

[![CI](https://github.com/Godoy94/notes-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/notes-app/actions/workflows/ci.yml)

App de anotações no estilo "bloquinho": cria, edita, fixa, organiza com etiquetas e busca. Fiz o mesmo app **duas vezes**, uma em **Angular** e outra em **React**, com as mesmas funcionalidades e o mesmo visual.

## O que dá para fazer

- Criar, editar e excluir notas (com opção de **desfazer** a exclusão).
- **Fixar** as notas importantes, que ficam sempre no topo.
- Adicionar até 5 **etiquetas** por nota, separadas por vírgula (`trabalho, ideias`). O `#` é opcional e tudo vira minúsculo.
- **Buscar** por título, texto ou etiqueta. A busca ignora acentos e maiúsculas: "reuniao" encontra "Reunião".
- **Filtrar por etiqueta** pela lateral ou clicando na etiqueta dentro do card.
- Escrever com um **markdown simples** e ver a pré-visualização: `# título`, `- lista`, `**negrito**`, `*itálico*` e `` `código` ``.
- Tudo fica salvo no `localStorage`.

Sobre o markdown: escrevi um conversor pequeno em vez de usar biblioteca, porque só precisava do básico. O texto é escapado antes de virar HTML, então não dá para injetar `<script>` numa nota (tem teste para isso).

## Acessibilidade

- Campos com label e mensagens de erro ligadas por `aria-describedby`.
- Botões de fixar e de filtro com `aria-pressed`, para o leitor de tela saber o que está ativo.
- O editor abre com o foco no título e fecha com `Esc`.
- Avisos (nota criada, atualizada, excluída) anunciados com `role="status"` e `role="alert"`.

## Tecnologias

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular) | Angular 22 (standalone components, signals, `linkedSignal`, zoneless), Tailwind CSS 4, testes com Vitest |
| [`react/`](react) | React 19, Vite, TypeScript, Tailwind CSS 4, testes com Vitest e React Testing Library, lint com oxlint |

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 22.22+ ou 24 (o CI usa a versão 24).

### Angular

```bash
cd angular
npm install
npm start          # abre em http://localhost:4200
npm test           # roda os testes uma vez
npm run build      # gera a versão de produção em dist/angular/browser
```

### React

```bash
cd react
npm install
npm run dev        # abre em http://localhost:5173
npm test           # roda os testes uma vez
npm run lint
npm run build      # gera a versão de produção em dist
```

## Estrutura

```
notes-app/
├── angular/src/app/
│   ├── core/            # notes.ts (busca, etiquetas, validação), markdown.ts, storage.ts
│   ├── notes-store.ts   # estado com signals + localStorage
│   ├── components/      # note-editor, note-card
│   └── app.ts / app.html
├── react/src/
│   ├── lib/             # as mesmas regras do Angular
│   ├── hooks/useNotes.ts
│   ├── components/      # NoteEditor, NoteCard
│   └── App.tsx
└── .github/workflows/ci.yml
```

## Testes

- **Regras**: leitura das etiquetas, validação, busca sem acento e com várias palavras, ordenação (fixadas primeiro), contagem de etiquetas, resumo do card, markdown (incluindo o escape de HTML) e `localStorage` com dados inválidos.
- **Tela**: criar, validar, pré-visualizar, editar, fixar e desafixar, excluir e desfazer, buscar e filtrar por etiqueta, foco e tecla `Esc`.

## Licença

[MIT](LICENSE) © Gustavo Godoy Domingues
