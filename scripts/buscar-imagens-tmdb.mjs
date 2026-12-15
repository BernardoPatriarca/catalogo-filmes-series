#!/usr/bin/env node
/**
 * Busca no TMDB o pôster e a imagem de fundo (backdrop) oficiais de cada título
 * do catálogo e gera a migration Flyway V5__imagens_tmdb.sql com URLs fixas.
 *
 * Script avulso: não faz parte da aplicação, que nunca chama o TMDB em tempo de execução.
 *
 * Uso:
 *   TMDB_API_KEY=... node scripts/buscar-imagens-tmdb.mjs
 *
 * Variáveis:
 *   TMDB_API_KEY  chave v3 (API Key) ou token v4 (Read Access Token) do TMDB. Obrigatória.
 *   BACKEND_URL   onde ler a lista de títulos (padrão http://localhost:8080).
 *
 * Um título só recebe imagens quando o resultado do TMDB bate com certeza:
 * mesmo tipo (movie/tv), mesmo ano e mesmo nome (original ou em português).
 * Os demais ficam com o valor atual e são listados no final.
 */
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const KEY = process.env.TMDB_API_KEY;
if (!KEY) {
  console.error('TMDB_API_KEY não definida. Defina a variável de ambiente e rode de novo.');
  process.exit(1);
}

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8080';
const TMDB = 'https://api.themoviedb.org/3';
const POSTER_BASE = 'https://image.tmdb.org/t/p/w780';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280';

const isV4Token = KEY.length > 40;
const SAIDA = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../backend/src/main/resources/db/migration/V5__imagens_tmdb.sql',
);

async function tmdb(rota, params = {}) {
  const url = new URL(TMDB + rota);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const headers = { accept: 'application/json' };
  if (isV4Token) headers.Authorization = `Bearer ${KEY}`;
  else url.searchParams.set('api_key', KEY);
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`TMDB ${rota} respondeu ${res.status}`);
  return res.json();
}

const normalizar = (s) =>
  (s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

async function listarTitulos() {
  const res = await fetch(`${BACKEND_URL}/api/titulos?size=1000&sort=titulo&direction=asc`);
  if (!res.ok) throw new Error(`Backend respondeu ${res.status}. O backend está rodando em ${BACKEND_URL}?`);
  const pagina = await res.json();
  return pagina.content;
}

/** Procura o título no TMDB e devolve o resultado só se houver certeza. */
async function encontrar(t) {
  const tipo = t.tipo === 'SERIE' ? 'tv' : 'movie';
  const campoAno = tipo === 'tv' ? 'first_air_date_year' : 'primary_release_year';
  const nomes = new Set([normalizar(t.tituloOriginal), normalizar(t.titulo)].filter(Boolean));

  const tentativas = [
    { query: t.tituloOriginal || t.titulo, language: 'en-US' },
    { query: t.titulo, language: 'pt-BR' },
  ];

  for (const tentativa of tentativas) {
    const dados = await tmdb(`/search/${tipo}`, {
      query: tentativa.query,
      [campoAno]: t.anoLancamento,
      language: tentativa.language,
      include_adult: false,
    });
    const candidatos = dados.results.filter((r) => {
      const data = tipo === 'tv' ? r.first_air_date : r.release_date;
      if (!data || Number(data.slice(0, 4)) !== t.anoLancamento) return false;
      const nomesTmdb = [r.title, r.name, r.original_title, r.original_name].map(normalizar);
      return nomesTmdb.some((n) => nomes.has(n));
    });
    if (candidatos.length === 1) return { tipo, id: candidatos[0].id };
    if (candidatos.length > 1) {
      // Mais de um com o mesmo nome e ano: fica com o mais popular só se a diferença for clara.
      const [a, b] = [...candidatos].sort((x, y) => y.popularity - x.popularity);
      if (a.popularity > b.popularity * 5) return { tipo, id: a.id };
      return null;
    }
  }
  return null;
}

/** poster_path (em português quando o TMDB tiver) e backdrop_path do título. */
async function imagens({ tipo, id }) {
  const detalhe = await tmdb(`/${tipo}/${id}`, { language: 'pt-BR' });
  return { poster: detalhe.poster_path, backdrop: detalhe.backdrop_path };
}

const sql = (s) => `'${String(s).replace(/'/g, "''")}'`;

async function main() {
  const titulos = await listarTitulos();
  const linhas = [];
  const semImagem = [];

  for (const t of titulos) {
    const achado = await encontrar(t);
    if (!achado) {
      semImagem.push(`${t.titulo} (${t.anoLancamento}): não encontrado com certeza`);
      continue;
    }
    const { poster, backdrop } = await imagens(achado);
    const sets = [];
    if (poster) sets.push(`poster_url = ${sql(POSTER_BASE + poster)}`);
    if (backdrop) sets.push(`backdrop_url = ${sql(BACKDROP_BASE + backdrop)}`);
    if (!poster || !backdrop) {
      semImagem.push(`${t.titulo} (${t.anoLancamento}): TMDB sem ${!poster ? 'pôster' : 'backdrop'}`);
    }
    if (sets.length === 0) continue;
    linhas.push(
      `-- ${t.titulo} -> TMDB ${achado.tipo}/${achado.id}\n` +
        `UPDATE titulo SET ${sets.join(', ')}\n` +
        ` WHERE titulo = ${sql(t.titulo)} AND ano_lancamento = ${t.anoLancamento} AND tipo = ${sql(t.tipo)};`,
    );
    console.log(`ok  ${t.titulo} -> ${achado.tipo}/${achado.id}`);
  }

  const conteudo = [
    '-- Imagens oficiais do TMDB (pôster 2:3 e imagem de fundo 16:9).',
    '-- Gerado por scripts/buscar-imagens-tmdb.mjs. A aplicação só usa estas URLs fixas.',
    '-- Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.',
    '',
    'ALTER TABLE titulo ADD COLUMN backdrop_url VARCHAR(500);',
    '',
    ...linhas,
    '',
  ].join('\n');

  await writeFile(SAIDA, conteudo, 'utf8');
  console.log(`\nMigration gerada em ${path.relative(process.cwd(), SAIDA)} (${linhas.length} títulos).`);
  if (semImagem.length) {
    console.log('\nPendências (valor atual mantido):');
    for (const s of semImagem) console.log(`  - ${s}`);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
