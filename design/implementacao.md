# Como aplicar o design no frontend

Passo a passo para levar o design para o Angular + PrimeNG do projeto. Nada no código foi alterado: os arquivos abaixo são o que muda.

## 1. Logo e favicon

Copie para `frontend/public/`:

- `design/favicon/*` (todos os arquivos)
- `design/logo/catalogo-wordmark.svg`
- `design/logo/catalogo-icone.svg`

O `logo.svg` antigo pode ser apagado depois que nada mais apontar para ele.

## 2. `frontend/src/index.html`

```html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Catálogo de Filmes e Séries</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#141414">
  <link rel="icon" href="favicon.ico" sizes="any">
  <link rel="icon" type="image/svg+xml" href="favicon.svg">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="manifest" href="site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body class="app-dark">
  <app-root></app-root>
</body>
</html>
```

## 3. Tema do PrimeNG

- Substitua `src/app/core/theme/theme-preset.ts` por `design/tokens/theme-preset.ts`.
- No `app.config.ts`, ligue o modo escuro pela classe do body:

```ts
providePrimeNG({
  theme: {
    preset: CatalogoPreset,
    options: { darkModeSelector: '.app-dark' },
  },
}),
```

## 4. Estilos globais (`src/styles.scss`)

- Copie `design/tokens/tokens.css` para `src/styles/tokens.css` e importe no começo do `styles.scss`.
- Apague o bloco `:root` antigo (cores claras e `--accent-gradient*`) e as sobrescritas `--p-button-primary-*` com degradê.
- Troque a fonte do `body` por `var(--font-ui)`.
- Remova todos os `background-clip: text` com degradê (`.stat-icon i`, `.entity-card-icon i`) e as sombras coloridas (`color-mix(... red ...)`).
- O badge de série (`.type-serie`) deixa de ser roxo: série usa `--brand-red` e filme usa contorno `--surface-border-strong`.
- As classes de pôster, billboard, fileiras e Top 10 estão prontas em `design/mockups/mockup.css` (seções Billboard, Rows, Top 10, Páginas internas) e podem ser copiadas.

## 5. Top bar (`app.html` + `app.scss`)

Troque o `p-menubar` por uma barra própria, mais próxima do padrão de streaming:

```html
<header class="topbar" [class.is-solid]="scrolled()">
  <a routerLink="/inicio" class="brand"><img src="catalogo-wordmark.svg" alt="Catálogo" /></a>
  <nav class="nav">
    <a routerLink="/inicio" routerLinkActive="is-active">Início</a>
    <a routerLink="/titulos" routerLinkActive="is-active">Filmes & Séries</a>
    <a routerLink="/generos" routerLinkActive="is-active">Gêneros</a>
    <a routerLink="/pessoas" routerLinkActive="is-active">Elenco</a>
    <a routerLink="/estatisticas" routerLinkActive="is-active">Estatísticas</a>
  </nav>
  <div class="topbar-actions">
    <p-button icon="pi pi-search" [text]="true" [rounded]="true" severity="contrast" ariaLabel="Buscar" />
    <p-button label="Novo título" icon="pi pi-plus" size="small" routerLink="/titulos" [queryParams]="{ novo: 1 }" />
  </div>
</header>
```

No `app.ts`, um signal `scrolled` ligado ao scroll da janela (verdadeiro a partir de ~40 px) deixa a barra sólida. Nas páginas internas, deixe sempre sólida. No celular (até 900 px), a navegação vira um menu (`p-drawer` ou `p-menu` em popup).

Os estilos `.topbar`, `.brand`, `.nav` e `.topbar-actions` estão em `design/mockups/mockup.css`.

## 6. Rotas

- `inicio`: nova página com billboard e fileiras (usa `top5MelhoresAvaliados` e a listagem de títulos por gênero/tipo).
- `estatisticas`: o dashboard atual com o visual novo.
- `''` redireciona para `inicio`. Mantenha `dashboard` redirecionando para `estatisticas` para não quebrar links antigos.

## 7. Textos

- Tire o “Olá! 👋” e os emojis da interface.
- Títulos de página curtos: “Filmes & Séries”, “Estatísticas”, “Gêneros”, “Elenco”.
