# Notas do README e das capturas

## Suposições (campos não preenchidos no prompt)

- Tipo: web (API Quarkus + front Angular).
- Frase: "Catálogo web de filmes e séries com avaliações, elenco e navegação por gênero."
- Motivo: praticar Quarkus e Angular de ponta a ponta.
- Idioma do README: português (pedido do autor).

## Dados pessoais e segredos

Busca em todos os arquivos versionados por nome do autor, e-mails, telefones, CPF/CNPJ, chaves e tokens: nada encontrado.

- `backend/src/main/resources/application.properties`: senha padrão de desenvolvimento (`DB_PASSWORD`, valor padrão local), já documentada.
- `backend/.env`: ignorado pelo Git (`.gitignore`), não lido nem copiado.
- A chave do TMDB fica só na variável de ambiente `TMDB_API_KEY`, fora do repositório.
- Avaliadores do seed têm nomes fictícios; o elenco é formado por pessoas públicas.

## Ambiente das capturas

- Banco só de demonstração: container `catalogo-demo-db` (postgres:18, porta 5433, volume `catalogo-demo-pgdata`), migrations V1 a V5 + `docs/demo-seed/demo-seed.sql`.
- Backend de demonstração na porta 8081 (jar gerado de uma cópia do `backend/`).
- Frontend: `ng serve` na 4200; o script redireciona as chamadas de `localhost:8080` para a 8081.
- Navegador: Google Chrome instalado na máquina, via `playwright-core` (sem baixar navegador).
- Script: `docs/screenshots/capture.mjs`.

O seed de demonstração tira as fotos de exemplo do placehold.co (texto laranja, fora da paleta) e acrescenta avaliações fictícias. No banco de desenvolvimento essas fotos continuam.
