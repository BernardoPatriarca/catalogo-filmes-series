# Catálogo de Filmes e Séries

Catálogo web de filmes e séries com avaliações, elenco e navegação por gênero.

![Página inicial](docs/screenshots/01-inicio.png)

## Funcionalidades

- Cadastrar filmes e séries com pôster, imagem de fundo, sinopse, gêneros e elenco
- Avaliar títulos com nota de 0 a 10 e comentário
- Navegar pela página inicial em fileiras: Top 10, mais avaliados, recentes e por gênero
- Buscar e filtrar por nome, tipo, gênero, ano e nota mínima, com os filtros na URL
- Ver a filmografia de cada pessoa do elenco
- Exportar a lista de títulos em CSV

## Tecnologias

- **Backend:** Java 21, Quarkus 3.38, Hibernate ORM com Panache, MapStruct, Flyway
- **Frontend:** Angular 21, TypeScript 5.9, PrimeNG 21
- **Banco:** PostgreSQL 16
- **Infra:** Docker Compose

## Telas

| | |
|---|---|
| ![](docs/screenshots/02-filmes-e-series.png) | ![](docs/screenshots/03-detalhe.png) |
| Filmes & Séries com filtros | Detalhe do título |
| ![](docs/screenshots/04-series-por-nota.png) | ![](docs/screenshots/05-pessoa.png) |
| Séries ordenadas por nota | Página de uma pessoa do elenco |
| ![](docs/screenshots/06-novo-titulo.png) | ![](docs/screenshots/m01-inicio.png) |
| Cadastro de título | Página inicial no celular |

## Como rodar

```bash
docker compose up --build
```

App em http://localhost:4200, API em http://localhost:8080/api e Swagger em http://localhost:8080/q/swagger-ui.

Sem Docker: `./mvnw quarkus:dev` em `backend/` (Java 21 e PostgreSQL local, banco `catalogo`) e `npm install && npm start` em `frontend/` (Node 20+).

O banco sobe com títulos, elenco e avaliações de exemplo. Dados extras usados nas capturas: `docs/demo-seed/`. O sistema não tem login.

## Observações

Projeto pessoal para praticar Quarkus e Angular de ponta a ponta. As imagens vêm do TMDB e ficam fixas no banco (migration V5, gerada por `scripts/buscar-imagens-tmdb.mjs`); o app não chama o TMDB em tempo de execução. Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
