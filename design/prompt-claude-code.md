Quero aplicar o novo design do Catálogo de Filmes e Séries (Angular + PrimeNG no frontend, Quarkus no backend). Todo o design está na pasta `design/` na raiz do projeto. Leia antes de começar: `design/README.md`, `design/implementacao.md`, `design/tokens/*` e os mockups em `design/mockups/` (abra os .html e veja as capturas em `design/mockups/screenshots/`). O resultado tem que ficar igual aos mockups: tema escuro no padrão de streaming (Netflix), vermelho #E50914 como única cor de destaque, sem degradês coloridos, sem sombras coloridas, sem emojis e sem ícones dentro de círculos coloridos.

## 1. Imagens em alta resolução (fazer primeiro)

Problema atual: os `poster_url` da migration V4 vêm da Wikipédia. Vários não são pôsteres (Breaking Bad e Stranger Things são logos, The Office é foto do elenco, Game of Thrones é cartão de título) e as imagens são pequenas. O destaque da página inicial estica um pôster vertical num espaço horizontal, e por isso fica borrado e cortado.

Faça assim:
- Use a API do TMDB para buscar as imagens oficiais. A chave fica na variável de ambiente `TMDB_API_KEY`. Se ela não existir, pare e me peça a chave (não invente URLs).
- Escreva um script avulso (fora do código da aplicação, ex.: `scripts/buscar-imagens-tmdb.mjs`) que, para cada título do banco, busca no TMDB por título original + ano + tipo (movie ou tv), pega `poster_path` e `backdrop_path` e gera uma nova migration Flyway `V5__imagens_tmdb.sql`.
- Na V5: adicione a coluna `backdrop_url varchar(500)` em `titulo` e faça os UPDATEs com URLs fixas:
  - pôster: `https://image.tmdb.org/t/p/w780{poster_path}`
  - backdrop: `https://image.tmdb.org/t/p/w1280{backdrop_path}`
- Não altere as migrations V1 a V4, que já foram aplicadas. Se algum título não for encontrado com certeza, deixe o valor atual e me liste no final.
- A aplicação não chama o TMDB em tempo de execução: só usa as URLs gravadas no banco.
- Backend: adicione `backdropUrl` na entidade `Titulo`, nos DTOs de resposta e de lista (`TituloResponseDTO`, `TituloListItemDTO`), no `TituloRequestDTO` e no mapper.
- Frontend: adicione `backdropUrl` nos models e um campo "URL da imagem de fundo (horizontal)" no formulário de título.
- Regras de uso:
  - Destaque da página inicial e topo da página de detalhe usam SEMPRE o `backdropUrl` (16:9). Se não houver backdrop, use fundo escuro chapado com o pôster ao lado; nunca estique o pôster na horizontal.
  - Cards usam o pôster em proporção 2:3, com `object-fit: cover`, `loading="lazy"` e `srcset` com w342/w500/w780 quando a URL for do TMDB.
  - Placeholder de imagem quebrada ou ausente: fundo #252525 com o título do filme em texto, sem ícone genérico.
- No rodapé, coloque o crédito exigido pelo TMDB: "Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB."

## 2. Marca, tema e top bar

Siga `design/implementacao.md`:
- Copie os arquivos de `design/favicon/` e as logos `catalogo-wordmark.svg` e `catalogo-icone.svg` para `frontend/public/`. Atualize o `index.html` (favicons, manifest, theme-color, fontes Anton e Inter, `class="app-dark"` no body).
- Substitua `core/theme/theme-preset.ts` pelo `design/tokens/theme-preset.ts`. O `app.config.ts` já usa `darkModeSelector: '.app-dark'`.
- Leve os tokens de `design/tokens/tokens.css` para os estilos globais e remova o tema claro antigo, os `--accent-gradient*`, os botões com degradê, os `background-clip: text` e as sombras coloridas do `styles.scss`.
- Troque o `p-menubar` pela top bar dos mockups: wordmark à esquerda; links em texto Início, Filmes & Séries, Gêneros, Elenco; busca e "Novo título" à direita. Transparente sobre o destaque da página inicial e sólida (#141414) ao rolar e nas outras páginas. No celular, os links viram um menu.

## 3. Página inicial: catálogo, não dashboard

Remova a tela de dashboard atual: os cards de números (Filmes, Séries, Nota média, Avaliações), o "Olá! 👋", a frase do gênero favorito e os dois gráficos (barras por gênero e rosca Filmes vs. Séries). Eles não ajudam quem quer escolher o que assistir. Remova também a dependência do Chart.js (`primeng/chart` e `chart.js`) se nada mais usar.

A rota `''` passa a abrir a nova página `inicio`; `dashboard` redireciona para `inicio`. A página é igual ao `design/mockups/inicio.html`:
- **Destaque**: billboard em tela cheia com o backdrop do título mais bem avaliado. Título em Anton caixa alta, nota, ano, tipo, duração ou temporadas, gêneros, sinopse curta (3 linhas no máximo) e os botões "Ver detalhes" (branco) e "Avaliar" (cinza translúcido).
- Depois, fileiras horizontais de pôsteres, cada uma com título e "Ver tudo" (leva para Filmes & Séries já filtrado):
  1. **Top 10 do catálogo**: maior nota média, com os números grandes vazados ao lado do pôster, como no mockup.
  2. **Em alta**: os mais avaliados, por quantidade de avaliações. O sistema não registra visualizações, então "mais assistidos" vira "mais avaliados".
  3. **Adicionados recentemente**: por `createdAt` decrescente.
  4. **Filmes em destaque**: tipo FILME, por nota.
  5. **Séries para maratonar**: tipo SERIE, por nota.
  6. **Uma fileira por gênero** (Ação, Drama, Crime, Comédia, Ficção científica etc.), gerada a partir dos gêneros do banco. Mostre só gêneros com pelo menos 4 títulos, até 6 fileiras.
- Fileira com rolagem horizontal e setas de navegação nas laterais (aparecem no hover, no desktop), com scroll snap. No hover, o pôster cresce 6%.
- Cada fileira carrega de forma independente com skeleton escuro. Fileira vazia não aparece.

Backend necessário:
- Hoje `TituloRepository` só ordena por `titulo`, `anoLancamento` e `notaMedia`. Adicione `totalAvaliacoes` (contagem de avaliações) e `createdAt` aos campos de ordenação válidos.
- Use o endpoint de busca existente (`GET /api/titulos` com `tipo`, `generoId`, `sort`, `direction`, `size`) para montar as fileiras. Não crie um endpoint por fileira.
- O endpoint de estatísticas pode continuar existindo, mas o frontend deixa de usá-lo na página inicial.

## 4. Outras telas

- **Filmes & Séries**: igual a `design/mockups/catalogo.html`. Chips Todos/Filmes/Séries, busca e filtros em linha, ordenação, grade de pôsteres 2:3 com nome, nota, ano e gênero embaixo. Editar e excluir aparecem no hover do pôster. Paginação discreta. Aceitar filtros pela URL (query params) para o "Ver tudo" das fileiras funcionar. Badge de série em vermelho e de filme em contorno (o roxo sai).
- **Detalhe**: igual a `design/mockups/detalhe.html`. Backdrop escurecido no topo, pôster, título grande, metadados, gêneros, botões Avaliar, Editar e Excluir; sinopse, elenco em avatares, ficha técnica, avaliações e a fileira "Títulos parecidos" (já existe `excluirId` no filtro).
- **Gêneros e Elenco**: só aplicar o tema escuro e os componentes novos, sem mudar o funcionamento.
- Diálogos, toasts, selects e inputs do PrimeNG no tema escuro (o preset já cuida disso; confira o contraste).

## Regras

- Não mude regras de negócio nem contratos existentes além do que está escrito aqui.
- Trabalhe por etapas, nesta ordem: 1 (imagens), 2 (marca, tema e top bar), 3 (início), 4 (outras telas). Ao terminar cada etapa, rode o build do frontend e os testes do backend, abra o app no navegador e compare com os mockups (desktop 1440 px e celular 390 px, sem rolagem horizontal na página).
- Acessibilidade: foco visível em branco, `alt` nas imagens, setas das fileiras com `aria-label`, contraste legível.
- Se algo no código atual contradisser este pedido, me pergunte antes de decidir.
- No final, me diga o que mudou em cada etapa, quais títulos ficaram sem imagem do TMDB e como testar.
