// Tira as capturas do README com o Chrome instalado na máquina (playwright-core, sem baixar navegador).
//
// Pré-requisitos: frontend em http://localhost:4200 e um backend de demonstração (padrão :8081)
// ligado a um banco só de demo com docs/demo-seed/demo-seed.sql aplicado.
// As chamadas do front para localhost:8080 são redirecionadas para API_URL, então o banco real não aparece.
//
//   npm i --prefix /tmp/pw playwright-core
//   PW_DIR=/tmp/pw node docs/screenshots/capture.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(path.join(process.env.PW_DIR ?? process.cwd(), 'noop.js'));
const { chromium, devices } = require('playwright-core');

const FRONT = process.env.FRONT_URL ?? 'http://localhost:4200';
const API = process.env.API_URL ?? 'http://localhost:8081';
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const OUT = path.dirname(fileURLToPath(import.meta.url));

async function idDe(titulo) {
  const r = await fetch(`${API}/api/titulos?titulo=${encodeURIComponent(titulo)}&size=5`).then((x) => x.json());
  return r.content.find((t) => t.titulo === titulo).id;
}
async function idPessoa(nome) {
  const r = await fetch(`${API}/api/pessoas`).then((x) => x.json());
  return r.find((p) => p.nome === nome).id;
}

async function novaPagina(browser, opts) {
  const ctx = await browser.newContext({ ...opts, reducedMotion: 'reduce', locale: 'pt-BR' });
  await ctx.route('http://localhost:8080/**', async (route) => {
    const url = route.request().url().replace('http://localhost:8080', API);
    route.fulfill({ response: await route.fetch({ url }) });
  });
  return ctx.newPage();
}

async function abrir(page, url) {
  await page.goto(FRONT + url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => !document.querySelector('.skeleton, .p-skeleton, .sk-poster, .sk-line'), null, { timeout: 15000 }).catch(() => {});
  await page.waitForFunction(() => [...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight && i.loading !== 'lazy' || i.getBoundingClientRect().top < innerHeight).every((i) => i.complete), null, { timeout: 15000 }).catch(() => {});
  await page.mouse.move(0, 0);
  await page.waitForTimeout(800);
}

async function foto(page, nome) {
  await page.screenshot({ path: path.join(OUT, nome) });
  console.log('ok', nome);
}

const browser = await chromium.launch({ executablePath: CHROME });
const breakingBad = await idDe('Breaking Bad');
const interestelar = await idDe('Interestelar');
const nolan = await idPessoa('Christopher Nolan');

const desk = await novaPagina(browser, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await abrir(desk, '/inicio');
await foto(desk, '01-inicio.png');
await abrir(desk, '/titulos');
await foto(desk, '02-filmes-e-series.png');
await abrir(desk, `/titulos/${interestelar}`);
await foto(desk, '03-detalhe.png');
await abrir(desk, '/titulos?tipo=SERIE&sort=notaMedia&direction=desc');
await foto(desk, '04-series-por-nota.png');
await abrir(desk, `/pessoas/${nolan}`);
await foto(desk, '05-pessoa.png');
await abrir(desk, '/titulos');
await desk.getByRole('button', { name: 'Novo título' }).first().click();
await desk.waitForSelector('.p-dialog');
await desk.waitForTimeout(800);
await foto(desk, '06-novo-titulo.png');

const mob = await novaPagina(browser, { ...devices['Pixel 7'] });
await abrir(mob, '/inicio');
await foto(mob, 'm01-inicio.png');
await abrir(mob, `/titulos/${breakingBad}`);
await foto(mob, 'm02-detalhe.png');

await browser.close();
