# Design — Catálogo de Filmes e Séries

Identidade visual e layout do Catálogo, no padrão de streaming: tema escuro, vermelho como única cor de marca, logo em tipografia condensada e uma interface em que os pôsteres são o destaque.

Abra `mockups/marca.html` no navegador para ver o guia completo. As telas ficam em `mockups/`, e as capturas em `mockups/screenshots/`.

## Estrutura

```
design/
├── README.md                 este guia
├── implementacao.md          como aplicar no Angular (passo a passo)
├── logo/
│   ├── catalogo-wordmark.svg           logo principal (vermelho)
│   ├── catalogo-wordmark-branco.svg    monocromática clara
│   ├── catalogo-wordmark-preto.svg     impressão / fundo claro sem cor
│   ├── catalogo-icone.svg              monograma C com fundo escuro
│   ├── catalogo-icone-transparente.svg monograma C vermelho, sem fundo
│   └── catalogo-icone-branco.svg       monograma C branco, sem fundo
├── favicon/
│   ├── favicon.ico            16, 32 e 48 px
│   ├── favicon.svg
│   ├── favicon-16.png, favicon-32.png
│   ├── apple-touch-icon.png   180 px
│   ├── icon-192.png, icon-512.png, icon-maskable-512.png
│   └── site.webmanifest
├── tokens/
│   ├── tokens.css             variáveis CSS (cores, tipografia, espaço, raio)
│   ├── _tokens.scss           as mesmas variáveis em SCSS + mixins
│   └── theme-preset.ts        preset do PrimeNG (Aura) no tema escuro
└── mockups/
    ├── marca.html             guia da marca
    ├── inicio.html            página inicial (billboard + fileiras + Top 10)
    ├── catalogo.html          Filmes & Séries (filtros + grade de pôsteres)
    ├── detalhe.html           detalhe do título
    ├── painel.html            estatísticas (antigo dashboard)
    ├── mockup.css
    └── screenshots/
```

## Logo

- **Wordmark**: “CATÁLOGO” em Anton, caixa alta, vermelho `#E50914`. As letras estão convertidas em contorno no SVG, então não depende da fonte instalada.
- **Ícone**: monograma “C” vermelho sobre quadrado `#141414` com cantos de 12/64. É o mesmo padrão do portfólio (B) e do ZELA (Z): uma letra, sem texto, traço grosso.
- Na top bar vai o wordmark. Na aba do navegador, no atalho do celular e em espaços pequenos vai o ícone.
- Respiro mínimo: a altura do “C” em volta. Tamanho mínimo: wordmark com 20 px de altura, ícone com 16 px.
- Não usar degradê, sombra, brilho, contorno, distorção nem outra cor no lugar do vermelho.

## Paleta

| Papel | Token | Hex |
|---|---|---|
| Marca / ação principal | `--brand-red` | `#E50914` |
| Hover | `--brand-red-hover` | `#F6121D` |
| Pressionado | `--brand-red-pressed` | `#B20710` |
| Fundo da página | `--surface-page` | `#141414` |
| Cards e painéis | `--surface-card` | `#1C1C1C` |
| Campos, tags | `--surface-raised` | `#252525` |
| Hover de superfície | `--surface-hover` | `#2F2F2F` |
| Bordas | `--surface-border` | `#2E2E2E` |
| Borda forte | `--surface-border-strong` | `#454545` |
| Título | `--text-strong` | `#FFFFFF` |
| Corpo | `--text-body` | `#E5E5E5` |
| Metadados | `--text-muted` | `#B3B3B3` |
| Placeholder | `--text-subtle` | `#808080` |
| Nota (estrelas) | `--rating` | `#F5B50A` |
| Sucesso | `--success` | `#46D369` |
| Aviso | `--warning` | `#E8A33D` |
| Erro | `--danger` | `#E5484D` |

Proporção de uso: cerca de 60% fundo, 20% superfícies, 10% texto e no máximo 10% vermelho. O vermelho fica para a marca e para a ação principal de cada tela.

## Tipografia

- **Anton**: só na logo, no título do billboard e nos números do Top 10. Sempre em caixa alta.
- **Inter** (400 a 800): toda a interface.
- Escala: página 40/800 · fileira 22/700 · corpo 16/400 · metadados 14/500 · rótulo 12/600.

## Layout

- **Top bar** de 68 px: wordmark à esquerda, navegação em texto (sem ícones), busca e “Novo título” à direita. Na página inicial fica transparente sobre o billboard e fica sólida ao rolar.
- **Início** (substitui o dashboard): billboard com o título mais bem avaliado, depois fileiras horizontais (Top 10 com números grandes, adicionados recentemente, séries, por gênero).
- **Filmes & Séries**: chips Todos/Filmes/Séries, filtros em linha, grade de pôsteres 2:3. Editar e excluir aparecem no hover.
- **Detalhe**: imagem de fundo escurecida, pôster, título grande, ações (Avaliar, Editar, Excluir), sinopse, elenco em avatares, avaliações e títulos parecidos.
- **Estatísticas**: os números e gráficos do dashboard atual, em cards escuros sem ícones decorativos.
- Navegação proposta: Início · Filmes & Séries · Gêneros · Elenco · Estatísticas.

## Princípios

Fazer:
- O pôster e a imagem do título são o destaque.
- Cores chapadas. Degradê só para escurecer imagem atrás de texto.
- Um único destaque de cor por tela.

Evitar (o que deixava o visual com “cara de IA”):
- Degradês coloridos em botões, badges e ícones.
- Sombras coloridas e brilho.
- Ícones dentro de círculos coloridos e emojis na interface (“Olá! 👋”).
- Uma segunda cor de destaque (o badge roxo de série sai; série usa o vermelho e filme usa contorno).

Os pôsteres dos mockups são ilustrações de exemplo. No app entram as imagens reais do `posterUrl`.
