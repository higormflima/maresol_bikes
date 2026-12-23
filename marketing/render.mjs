import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = resolve(import.meta.dirname, '..');
const outDir = resolve(import.meta.dirname, 'imagens');
const business = JSON.parse(await readFile(resolve(root, 'src/data/business.json'), 'utf8'));

const browser = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((path) => path && existsSync(path));
if (!browser) throw new Error('Nenhum navegador encontrado. Defina BROWSER_PATH com o caminho do Edge ou Chrome.');

const price = `R$ ${business.pricing.amount}`;
const phone = business.contact.display;
const shortLink = 'tinyurl.com/maresolbikes';
const instagram = '@mare_sol2023';
const qr = {
  site: await readFile(resolve(import.meta.dirname, 'qr/site.svg'), 'utf8'),
  whatsapp: await readFile(resolve(import.meta.dirname, 'qr/whatsapp.svg'), 'utf8'),
};

const icons = {
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2a9.84 9.84 0 0 0-8.5 14.77L2 22l5.38-1.41A9.96 9.96 0 1 0 12.04 2Zm5.76 14.23c-.25.7-1.47 1.34-2.02 1.4-.52.07-1.18.1-1.91-.13-.44-.14-1-.32-1.73-.63-3.04-1.31-5.02-4.36-5.18-4.57-.15-.21-1.24-1.65-1.24-3.15 0-1.5.79-2.24 1.07-2.54.28-.31.61-.39.82-.39h.59c.19.01.45-.07.7.54.25.61.86 2.09.93 2.24.08.16.13.34.03.55-.1.2-.15.33-.3.51-.16.18-.32.4-.46.54-.16.15-.32.32-.14.63.18.31.81 1.32 1.74 2.14 1.2 1.06 2.21 1.39 2.52 1.55.31.15.49.13.67-.08.18-.2.77-.9.98-1.21.2-.31.41-.26.69-.16.28.1 1.78.84 2.08.99.31.16.51.23.59.36.08.13.08.75-.17 1.45Z"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M10 14a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5M14 10a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></g></svg>',
};

const brandMark = `<svg viewBox="0 0 74 60" aria-hidden="true">
  <circle cx="53" cy="15" r="10" fill="#fbbf24"/>
  <path d="M6 40c10-10 20-10 30 0s20 10 32 0v11H6z" fill="#0ea5e9"/>
  <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="19" cy="39" r="10"/><circle cx="54" cy="39" r="10"/>
    <path d="m19 39 12-17 12 17H19zm12-17h17M24 15h12m-5 7 5 17 18-17"/>
  </g>
</svg>`;

const bike = ({ basket = false, color = '#082f49' } = {}) => `<svg class="bike" viewBox="0 0 560 300" aria-hidden="true" style="fill:none;stroke:${color};stroke-linecap:round;stroke-linejoin:round;stroke-width:13px">
  <circle cx="123" cy="200" r="67"/><circle cx="430" cy="200" r="67"/>
  <path d="m123 200 92-117 111 117H123l92-117h185l30 117M177 56h83M215 83l-22-37M266 200l65-146M371 56h72"/>
  <path d="m215 83 111 117" style="stroke:#f97316"/>
  ${basket ? '<path d="M391 45h67v66h-77z" style="fill:rgba(251,191,36,.55);stroke-width:8px"/>' : ''}
</svg>`;

// Paisagem do site (sol, coqueiro, ondas e bicicleta) em 1080x600.
const scene = ({ sun = true, palm = true, bikeX = 345 } = {}) => `<svg class="scene" viewBox="0 0 1080 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  ${sun ? '<circle cx="905" cy="120" r="78" fill="#fbbf24"/>' : ''}
  <path d="M0 250c170-60 320-52 470 10 160 66 330 62 610-20v360H0z" fill="#77d4ef"/>
  <path d="M0 330c180-64 360-46 530 30 165 72 345 56 550-14v254H0z" fill="#0ea5e9"/>
  <path d="M0 455c200-52 390-36 590 20 170 46 330 40 490 2v123H0z" fill="#075985"/>
  ${palm ? `<g transform="translate(95 60) scale(1.05)">
    <path d="M70 307C80 214 70 134 61 67" fill="none" stroke="#8c5529" stroke-width="17" stroke-linecap="round"/>
    <g fill="#15803d"><path d="M62 77C15 28-35 43-55 57 2 67 38 79 62 77Z"/><path d="M62 77C28 19 56-10 75-29 83 21 79 51 62 77Z"/><path d="M62 77c48-47 91-35 113-19-49 10-81 23-113 19Z"/><path d="M62 77c-1-52-33-70-51-77 0 38 21 65 51 77Z"/><path d="M62 77C91 28 132 40 151 56 102 67 80 74 62 77Z"/></g>
  </g>` : ''}
  <g transform="translate(${bikeX} 150) scale(.92)" fill="none" stroke="#082f49" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="120" cy="154" r="78" stroke-width="14"/><circle cx="454" cy="154" r="78" stroke-width="14"/>
    <path d="m120 154 100-124 104 124H120l100-124h190l44 124M184 13h70M220 30l-17-31M277 154l61-145M370 30h62" stroke-width="17"/>
    <path d="m220 30 57 124" stroke="#f59e0b" stroke-width="17"/><path d="M338 8h58" stroke="#fbbf24" stroke-width="22"/><path d="M174 0h67" stroke="#fff" stroke-width="22"/>
  </g>
</svg>`;

const css = (width, height, base) => `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${width}px; height: ${height}px; overflow: hidden; }
body { position: relative; font-family: Aptos, 'Segoe UI', system-ui, sans-serif; font-size: ${base}px; color: #082f49; line-height: 1.35; -webkit-font-smoothing: antialiased; }
.h { font-family: 'Aptos Display', Aptos, 'Segoe UI', sans-serif; font-weight: 800; letter-spacing: -.035em; line-height: 1.02; }
.h em { font-style: normal; color: #0369a1; }
.dark { color: #fff; }
.dark .h em { color: #fbbf24; }
.eyebrow { display: flex; align-items: center; gap: .6em; font-size: .72em; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: #075985; }
.eyebrow::before { content: ''; width: 1.8em; height: .24em; border-radius: 9px; background: #fbbf24; }
.dark .eyebrow { color: #bae6fd; }
.muted { color: #315d6f; }
.dark .muted { color: #d8f2fb; }
.brand { display: flex; align-items: center; gap: .45em; color: #075985; }
.dark .brand { color: #fff; }
.brand > svg { width: 2.3em; color: currentColor; }
.brand b { display: block; font-family: 'Aptos Display', Aptos, 'Segoe UI', sans-serif; font-size: 1.15em; font-weight: 800; line-height: 1; letter-spacing: -.02em; }
.brand small { display: block; margin-top: .25em; font-size: .5em; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; opacity: .8; }
.wa { display: inline-flex; align-items: center; gap: .45em; padding: .55em 1.1em; border-radius: 999px; background: #16a765; color: #fff; font-weight: 800; box-shadow: 0 .4em 1em rgba(10, 130, 75, .25); }
.wa svg, .info svg { width: 1.15em; height: 1.15em; flex: none; }
.card { border-radius: .9em; background: #fff; box-shadow: 0 .8em 2.2em rgba(8, 47, 73, .13); }
.chips { display: flex; flex-wrap: wrap; gap: .4em; list-style: none; }
.chips li { padding: .3em .75em; border: 2px solid rgba(255, 255, 255, .3); border-radius: 999px; color: #d8f2fb; font-size: .78em; }
.check { display: grid; gap: .5em; list-style: none; }
.check li { display: flex; align-items: center; gap: .55em; }
.check li::before { content: '✓'; display: grid; flex: none; width: 1.25em; height: 1.25em; place-items: center; border-radius: 50%; background: #fbbf24; color: #082f49; font-size: .8em; font-weight: 800; }
.foot { position: absolute; display: flex; align-items: center; justify-content: space-between; gap: 1em; }
.info { display: grid; gap: .3em; justify-items: end; font-size: .82em; font-weight: 700; }
.info span { display: flex; align-items: center; gap: .4em; }
.scene { position: absolute; left: 0; bottom: 0; width: 100%; }
.offer { display: inline-flex; align-items: center; gap: 1em; padding: .7em 1.1em; }
.offer strong { display: block; font-family: 'Aptos Display', Aptos, 'Segoe UI', sans-serif; font-size: 1.45em; line-height: 1.05; letter-spacing: -.02em; }
.offer span { display: block; color: #315d6f; font-size: .72em; }
.offer i { width: 2px; align-self: stretch; background: rgba(8, 47, 73, .13); }
.offer .free { color: #0369a1; }
`;

const footer = ({ dark = false, link = true, style = '' } = {}) => `<footer class="foot ${dark ? 'dark' : ''}" style="${style}">
  <div class="brand">${brandMark}<span><b>Mar e Sol</b><small>Aluguel de bicicletas</small></span></div>
  <div class="info">
    <span>${icons.whatsapp} ${phone}</span>
    ${link ? `<span>${icons.link} ${shortLink}</span>` : ''}
  </div>
</footer>`;

const offer = `<div class="card offer">
  <div><strong>${price}</strong><span>por bicicleta, por diária</span></div><i></i>
  <div><strong class="free">Entrega grátis</strong><span>em toda Caraguatatuba</span></div>
</div>`;

const neighborhoods = business.serviceArea.neighborhoods.map((name) => `<li>${name}</li>`).join('') + '<li>e demais bairros</li>';

const steps = [
  ['Escolha as bicicletas', 'Praianas para adultos ou infantis aro 24.'],
  ['Chame no WhatsApp', 'Consulte a disponibilidade e combine a entrega.'],
  ['Receba e aproveite', 'Entregamos no hotel, pousada ou local combinado.'],
  ['Devolva combinando', 'A equipe retira a bicicleta no horário acordado.'],
];

const bikeCard = ({ badge, title, basket, gradient }) => `<article class="card bike-card">
  <div class="bike-card__visual" style="background:${gradient}"><span class="badge">${badge}</span>${bike({ basket })}</div>
  <div class="bike-card__body"><h3 class="h">${title}</h3><p><strong>${price}</strong> / diária</p></div>
</article>`;

const bikeCardCss = `
.bike-card { overflow: hidden; }
.bike-card__visual { position: relative; display: grid; place-items: center; height: 7.4em; }
.bike-card__visual .bike { width: 86%; margin-top: .6em; }
.badge { position: absolute; top: .6em; left: .6em; padding: .25em .7em; border-radius: 999px; background: #fff; font-size: .62em; font-weight: 800; }
.bike-card__body { padding: .8em 1em 1em; }
.bike-card__body h3 { margin-bottom: .3em; font-size: 1.15em; letter-spacing: -.02em; }
.bike-card__body p { color: #315d6f; font-size: .8em; }
.bike-card__body strong { color: #0369a1; font-family: 'Aptos Display', Aptos, 'Segoe UI', sans-serif; font-size: 2em; letter-spacing: -.02em; }
`;

const adultCard = { badge: 'Adultos', title: 'Praiana adulto', basket: false, gradient: 'linear-gradient(145deg,#e0f2fe,#fef9c3)' };
const kidsCard = { badge: 'Aro 24', title: 'Bicicleta infantil', basket: true, gradient: 'linear-gradient(145deg,#fff1db,#e0f8ff)' };

const pieces = [
  // Instagram — feed (1080x1350, formato 4:5)
  {
    file: 'instagram/feed-01-apresentacao.png', width: 1080, height: 1350, base: 40,
    body: `<body style="background:linear-gradient(180deg,#dff7ff,#fff8dc)">
      <div style="position:absolute;inset:80px 80px auto;z-index:1">
        <div class="brand" style="font-size:36px">${brandMark}<span><b>Mar e Sol</b><small>Aluguel de bicicletas</small></span></div>
        <p class="eyebrow" style="margin:70px 0 26px">Litoral Norte de SP</p>
        <h1 class="h" style="font-size:124px">Aluguel de bicicletas em <em>Caraguatatuba</em></h1>
        <div style="margin-top:44px">${offer}</div>
      </div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:520px">${scene()}</div>
      ${footer({ dark: true, style: 'left:80px;right:80px;bottom:44px;font-size:34px' })}
    </body>`,
  },
  {
    file: 'instagram/feed-02-entrega-gratis.png', width: 1080, height: 1350, base: 40,
    body: `<body class="dark" style="background:#075985">
      <svg style="position:absolute;right:-330px;top:-330px;width:640px;opacity:.5" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="none" stroke="#fbbf24" stroke-width="3" stroke-dasharray="10 9"/></svg>
      <div style="position:absolute;inset:80px 80px auto">
        <p class="eyebrow" style="margin-bottom:28px">Entrega e retirada grátis</p>
        <h1 class="h" style="font-size:104px;max-width:900px">Você escolhe o lugar. <em>A gente leva a bicicleta.</em></h1>
        <ul class="check" style="margin:52px 0 56px;font-size:38px">
          <li>Hotéis, pousadas e casas de temporada</li>
          <li>Qualquer local que você combinar</li>
          <li>Sem custo em toda a cidade</li>
        </ul>
        <p style="margin-bottom:22px;font-size:32px;font-weight:800">Atendemos todos os bairros de Caraguatatuba:</p>
        <ul class="chips" style="font-size:34px">${neighborhoods}</ul>
      </div>
      ${footer({ dark: true, style: 'left:80px;right:80px;bottom:56px;padding-top:36px;border-top:2px solid rgba(255,255,255,.18);font-size:34px' })}
    </body>`,
  },
  {
    file: 'instagram/feed-03-bicicletas.png', width: 1080, height: 1350, base: 40,
    extraCss: bikeCardCss,
    body: `<body style="background:linear-gradient(180deg,#fff,#f1fbff)">
      <div style="position:absolute;inset:80px 80px auto">
        <p class="eyebrow" style="margin-bottom:28px">Escolha seu passeio</p>
        <h1 class="h" style="font-size:100px">Bicicletas praianas para <em>adultos e crianças</em></h1>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:36px;margin-top:60px;font-size:40px">
          ${bikeCard(adultCard)}${bikeCard(kidsCard)}
        </div>
        <p class="muted" style="margin-top:40px;font-size:34px;text-align:center"><strong style="color:#082f49">Cadeirinhas infantis disponíveis</strong> para os pequenos</p>
      </div>
      ${footer({ style: 'left:80px;right:80px;bottom:56px;padding-top:36px;border-top:2px solid rgba(8,47,73,.12);font-size:34px' })}
    </body>`,
  },
  {
    file: 'instagram/feed-04-como-funciona.png', width: 1080, height: 1350, base: 40,
    extraCss: `.steps { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; list-style: none; }
      .steps li { padding: 30px 32px; }
      .steps b { display: grid; width: 74px; height: 74px; margin-bottom: 20px; place-items: center; border-radius: 50%; background: #fbbf24; font-size: 30px; }
      .steps h3 { margin-bottom: 10px; font-size: 38px; letter-spacing: -.02em; }
      .steps p { color: #315d6f; font-size: 28px; }`,
    body: `<body style="background:#f1fbff">
      <div style="position:absolute;inset:80px 80px auto">
        <p class="eyebrow" style="margin-bottom:28px">Sem complicação</p>
        <h1 class="h" style="font-size:92px">Como alugar sua <em>bicicleta</em></h1>
        <ol class="steps" style="margin-top:44px">
          ${steps.map(([title, text], index) => `<li class="card"><b>0${index + 1}</b><h3 class="h">${title}</h3><p>${text}</p></li>`).join('')}
        </ol>
      </div>
      ${footer({ style: 'left:80px;right:80px;bottom:56px;padding-top:36px;border-top:2px solid rgba(8,47,73,.12);font-size:34px' })}
    </body>`,
  },
  {
    file: 'instagram/feed-05-empresa-familiar.png', width: 1080, height: 1350, base: 40,
    extraCss: `.years { position: relative; display: grid; flex: none; width: 330px; height: 330px; place-items: center; align-content: center; border-radius: 50%; background: #082f49; color: #fff; text-align: center; }
      .years::before { content: ''; position: absolute; inset: 34px; border-radius: 50%; background: #0b3b5a; }
      .years strong { position: relative; color: #fbbf24; font-family: 'Aptos Display', Aptos, 'Segoe UI', sans-serif; font-size: 150px; line-height: .9; }
      .years span { position: relative; font-size: 19px; font-weight: 800; letter-spacing: .1em; line-height: 1.25; text-transform: uppercase; }
      .pills { display: flex; flex-wrap: wrap; gap: 16px; list-style: none; }
      .pills li { padding: 14px 26px; border-radius: 999px; background: #fff; font-size: 30px; font-weight: 700; box-shadow: 0 8px 22px rgba(8, 47, 73, .08); }`,
    body: `<body style="background:#fff9df">
      <div style="position:absolute;inset:80px 80px auto">
        <p class="eyebrow" style="margin-bottom:28px">Uma história familiar</p>
        <h1 class="h" style="font-size:104px">Mais tempo entre <em>família e amigos</em></h1>
        <div style="display:flex;align-items:center;gap:50px;margin:56px 0 50px">
          <div class="years"><strong>3</strong><span>anos de<br>caminhos felizes</span></div>
          <p class="muted" style="flex:1;font-size:38px">A Mar e Sol é uma empresa familiar que leva a bicicleta até você para descobrir Caraguatatuba ao ar livre.</p>
        </div>
        <ul class="pills"><li>Bicicletas infantis aro 24</li><li>Cadeirinhas disponíveis</li><li>Atendimento para grupos</li></ul>
      </div>
      ${footer({ style: 'left:80px;right:80px;bottom:56px;padding-top:36px;border-top:2px solid rgba(8,47,73,.12);font-size:34px' })}
    </body>`,
  },

  // Instagram — stories (1080x1920). O topo e a base (≈250px) ficam livres para a interface do app.
  {
    file: 'instagram/story-01-site-no-ar.png', width: 1080, height: 1920, base: 44,
    body: `<body style="background:linear-gradient(180deg,#dff7ff,#fff8dc)">
      <div style="position:absolute;inset:260px 90px auto">
        <div class="brand" style="font-size:40px">${brandMark}<span><b>Mar e Sol</b><small>Aluguel de bicicletas</small></span></div>
        <p class="eyebrow" style="margin:80px 0 28px">Novidade</p>
        <h1 class="h" style="font-size:150px">Nosso site está <em>no ar!</em></h1>
        <p class="muted" style="margin:40px 0 50px;font-size:44px">Preços, bicicletas, entrega grátis e respostas para as dúvidas mais comuns em um só lugar.</p>
        <div class="card" style="display:inline-flex;align-items:center;gap:20px;padding:26px 40px;font-size:52px;font-weight:800;color:#075985"><span style="width:56px;display:flex">${icons.link}</span>${shortLink}</div>
      </div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:640px">${scene({ palm: false })}</div>
    </body>`,
  },
  {
    file: 'instagram/story-02-avalie-no-google.png', width: 1080, height: 1920, base: 44,
    body: `<body class="dark" style="background:#082f49">
      <div style="position:absolute;inset:300px 90px auto">
        <div style="display:flex;gap:18px;color:#fbbf24">${Array(5).fill(`<span style="width:130px;display:flex">${icons.star}</span>`).join('')}</div>
        <p class="eyebrow" style="margin:90px 0 28px">Sua opinião vale muito</p>
        <h1 class="h" style="font-size:150px">Pedalou com a <em>Mar e Sol?</em></h1>
        <p class="muted" style="margin-top:44px;font-size:48px">Conte como foi o passeio no Google. Leva 1 minutinho e ajuda muito nossa empresa familiar.</p>
        <p style="margin-top:80px;font-size:44px;font-weight:800">Toque no link abaixo ↓</p>
      </div>
      ${footer({ dark: true, link: false, style: 'left:90px;right:90px;bottom:300px;font-size:38px' })}
    </body>`,
  },
  {
    file: 'instagram/story-03-oferta.png', width: 1080, height: 1920, base: 44,
    body: `<body style="background:linear-gradient(180deg,#dff7ff,#fff8dc)">
      <div style="position:absolute;inset:260px 90px auto">
        <p class="eyebrow" style="margin-bottom:28px">Pedale pela orla</p>
        <h1 class="h" style="font-size:118px">Sua bike em <em>Caraguatatuba</em></h1>
        <div class="card" style="margin:60px 0 50px;padding:44px 50px">
          <p class="h" style="color:#0369a1;font-size:190px;line-height:.95">${price}</p>
          <p class="muted" style="font-size:44px">por bicicleta, por diária</p>
        </div>
        <ul class="check" style="font-size:42px;gap:22px">
          <li>Entrega e retirada grátis na cidade</li>
          <li>Todos os dias, das 9h às 21h</li>
          <li>Adulto, infantil aro 24 e cadeirinha</li>
        </ul>
        <p style="margin-top:60px"><span class="wa" style="font-size:46px">${icons.whatsapp} ${phone}</span></p>
      </div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:330px">${scene({ palm: false, sun: false, bikeX: 520 })}</div>
    </body>`,
  },

  // Instagram — capas dos destaques (o app recorta o centro em círculo)
  ...[
    ['destaque-bicicletas', bike({ color: '#fff' }), 560],
    ['destaque-precos', '<span class="h" style="color:#fff;font-size:300px;letter-spacing:-.05em">R$</span>', 0],
    ['destaque-entrega', `<span style="display:flex;color:#fff;width:420px">${icons.pin}</span>`, 0],
    ['destaque-avaliacoes', `<span style="display:flex;color:#fbbf24;width:440px">${icons.star}</span>`, 0],
    ['destaque-contato', `<span style="display:flex;color:#fff;width:400px">${icons.whatsapp}</span>`, 0],
  ].map(([name, icon, width]) => ({
    file: `instagram/${name}.png`, width: 1080, height: 1920, base: 40,
    body: `<body style="display:grid;place-items:center;background:#075985">
      <div style="display:grid;width:760px;height:760px;place-items:center;border-radius:50%;background:#0369a1">
        ${width ? `<div style="width:${width}px">${icon}</div>` : icon}
      </div>
    </body>`,
  })),

  // Perfil da Empresa no Google — sem o link curto (no Google usa-se só o link completo)
  {
    file: 'google/logo.png', width: 720, height: 720, base: 40,
    body: `<body style="display:grid;place-items:center;background:#fff">
      <div style="width:560px;color:#075985">${brandMark}</div>
    </body>`,
  },
  {
    file: 'google/capa.png', width: 1080, height: 608, base: 32,
    body: `<body style="background:linear-gradient(180deg,#dff7ff,#fff8dc)">
      <div style="position:absolute;left:0;right:0;bottom:0;height:520px">${scene({ palm: false, sun: false, bikeX: 560 })}</div>
      <svg style="position:absolute;right:46px;top:26px;width:96px" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#fbbf24"/></svg>
      <div style="position:absolute;inset:40px 70px auto">
        <p class="eyebrow" style="margin-bottom:14px">Mar e Sol</p>
        <h1 class="h" style="font-size:56px;max-width:480px">Aluguel de bicicletas em <em>Caraguatatuba</em></h1>
      </div>
    </body>`,
  },
  {
    file: 'google/post-01-preco.png', width: 1200, height: 900, base: 36,
    extraCss: bikeCardCss,
    body: `<body style="background:linear-gradient(180deg,#dff7ff,#fff8dc)">
      <div style="position:absolute;top:80px;left:80px;width:560px">
        <p class="eyebrow" style="margin-bottom:24px">Aluguel por diária</p>
        <h1 class="h" style="font-size:96px"><em>${price}</em> por bicicleta</h1>
        <p class="muted" style="margin-top:30px;font-size:36px">Entrega e retirada grátis em toda Caraguatatuba. Todos os dias, das 9h às 21h.</p>
      </div>
      <div style="position:absolute;top:110px;right:80px;width:440px;font-size:44px">${bikeCard(adultCard)}</div>
      ${footer({ link: false, style: 'left:80px;right:80px;bottom:50px;padding-top:30px;border-top:2px solid rgba(8,47,73,.12);font-size:32px' })}
    </body>`,
  },
  {
    file: 'google/post-02-entrega-gratis.png', width: 1200, height: 900, base: 36,
    body: `<body class="dark" style="background:#075985">
      <svg style="position:absolute;right:60px;top:70px;width:460px" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="78" fill="none" stroke="#fbbf24" stroke-width="3" stroke-dasharray="10 9"/>
      </svg>
      ${[[700, 110], [990, 290], [760, 450]].map(([x, y], index) => `<div style="position:absolute;left:${x}px;top:${y}px;display:grid;width:96px;height:96px;place-items:center;border:10px solid rgba(255,255,255,.4);border-radius:50% 50% 50% 0;background:#fff;color:#075985;font-size:34px;font-weight:800;transform:rotate(-45deg)"><span style="transform:rotate(45deg)">${index + 1}</span></div>`).join('')}
      <div style="position:absolute;top:80px;left:80px;width:600px">
        <p class="eyebrow" style="margin-bottom:24px">Entrega grátis</p>
        <h1 class="h" style="font-size:92px">Levamos a bicicleta <em>até você</em></h1>
        <p class="muted" style="margin-top:30px;font-size:36px">Hotéis, pousadas, casas de temporada ou onde você combinar, em todos os bairros de Caraguatatuba.</p>
      </div>
      ${footer({ dark: true, link: false, style: 'left:80px;right:80px;bottom:50px;padding-top:30px;border-top:2px solid rgba(255,255,255,.18);font-size:32px' })}
    </body>`,
  },
  {
    file: 'google/post-03-familia.png', width: 1200, height: 900, base: 36,
    extraCss: bikeCardCss,
    body: `<body style="background:#fff9df">
      <div style="position:absolute;top:80px;left:80px;width:580px">
        <p class="eyebrow" style="margin-bottom:24px">Para toda a família</p>
        <h1 class="h" style="font-size:92px">Passeio em família <em>na orla</em></h1>
        <p class="muted" style="margin-top:30px;font-size:36px">Bicicletas infantis aro 24 e cadeirinhas para crianças. ${price} a diária, com entrega grátis.</p>
      </div>
      <div style="position:absolute;top:110px;right:80px;width:440px;font-size:44px">${bikeCard(kidsCard)}</div>
      ${footer({ link: false, style: 'left:80px;right:80px;bottom:50px;padding-top:30px;border-top:2px solid rgba(8,47,73,.12);font-size:32px' })}
    </body>`,
  },
];

// Impressão — medidas finais + 3 mm de sangria em cada lado. Textos ficam a pelo menos 5 mm da borda.
const contactList = (size) => `<ul class="contacts" style="font-size:${size}px">
  <li>${icons.whatsapp}<span><b>${phone}</b> WhatsApp</span></li>
  <li>${icons.link}<span>${shortLink}</span></li>
  <li>${icons.instagram}<span>${instagram}</span></li>
  <li>${icons.clock}<span>Todos os dias, das 9h às 21h</span></li>
</ul>`;

const printCss = `
.contacts { display: grid; gap: .5em; list-style: none; }
.contacts li { display: flex; align-items: center; gap: .5em; }
.contacts svg { width: 1.25em; height: 1.25em; flex: none; color: #0369a1; }
.contacts b { font-weight: 800; }
.qr { display: block; padding: 3px; border-radius: 6px; background: #fff; }
.qr svg { display: block; width: 100%; height: auto; }
`;

const waveStrip = (style) => `<svg style="position:absolute;left:0;width:100%;${style}" viewBox="0 0 600 70" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 26c120-30 250-30 340 4s190 30 260-6v46H0z" fill="#0ea5e9"/>
  <path d="M0 48c150-26 300-20 430 0 65 10 120 8 170-6v28H0z" fill="#075985"/>
</svg>`;

pieces.push(
  {
    file: 'impressao/cartao-visita-frente', widthMm: 96, heightMm: 56, base: 14, extraCss: printCss,
    body: `<body style="background:linear-gradient(180deg,#dff7ff,#fff8dc)">
      <svg style="position:absolute;right:34px;top:26px;width:34px" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#fbbf24"/></svg>
      <div style="position:absolute;right:30px;top:78px;width:118px">${bike()}</div>
      <div style="position:absolute;top:26px;left:28px">
        <div class="brand" style="font-size:15px">${brandMark}<span><b>Mar e Sol</b><small>Aluguel de bicicletas</small></span></div>
        <h1 class="h" style="margin-top:16px;font-size:19px;max-width:170px">Aluguel de bicicletas em <em>Caraguatatuba</em></h1>
      </div>
      ${waveStrip('bottom:0;height:44px')}
    </body>`,
  },
  {
    file: 'impressao/cartao-visita-verso', widthMm: 96, heightMm: 56, base: 14, extraCss: printCss,
    body: `<body style="background:#fff">
      <div style="position:absolute;left:28px;top:24px;right:120px">
        <p class="h" style="color:#075985;font-size:15px">Entrega e retirada grátis</p>
        <p class="muted" style="margin:2px 0 10px;font-size:9.5px">em todos os bairros · ${price} a diária</p>
        ${contactList(9.5)}
      </div>
      <div style="position:absolute;right:28px;top:26px;width:82px;text-align:center">
        <div class="qr">${qr.site}</div>
        <p style="margin-top:3px;font-size:8px;font-weight:800;color:#075985">Acesse o site</p>
      </div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:20px;background:#075985"></div>
      <div style="position:absolute;left:0;right:0;bottom:20px;height:5px;background:#fbbf24"></div>
    </body>`,
  },
  {
    file: 'impressao/flyer-a5', widthMm: 154, heightMm: 216, base: 18, extraCss: `${printCss}
      .qr-card { display: grid; justify-items: center; padding: 12px 10px; border-radius: 14px; background: #fff; color: #082f49; text-align: center; }
      .qr-card .qr { width: 84px; padding: 0; }
      .qr-card strong { display: block; margin-top: 6px; font-family: 'Aptos Display', Aptos, 'Segoe UI', sans-serif; font-size: 15px; line-height: 1.15; }
      .qr-card span { display: block; margin-top: 2px; color: #0369a1; font-size: 12.5px; font-weight: 800; white-space: nowrap; }`,
    body: `<body style="background:linear-gradient(180deg,#dff7ff,#fff8dc)">
      <svg style="position:absolute;right:40px;top:34px;width:70px" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#fbbf24"/></svg>
      <div style="position:absolute;inset:36px 36px auto">
        <div class="brand" style="font-size:20px">${brandMark}<span><b>Mar e Sol</b><small>Aluguel de bicicletas</small></span></div>
        <p class="eyebrow" style="margin:28px 0 12px">Litoral Norte de SP</p>
        <h1 class="h" style="font-size:56px">Aluguel de bicicletas em <em>Caraguatatuba</em></h1>
        <div style="margin-top:18px;font-size:17px">${offer}</div>
      </div>
      <ul class="check" style="position:absolute;left:36px;top:414px;width:320px;font-size:15px;gap:8px">
        <li>Entrega e retirada grátis</li>
        <li>Em todos os bairros da cidade</li>
        <li>Adulto, infantil aro 24 e cadeirinha</li>
        <li>Todos os dias, das 9h às 21h</li>
      </ul>
      <div style="position:absolute;right:36px;top:410px;width:180px">${bike()}</div>
      ${waveStrip('bottom:208px;height:70px')}
      <div class="dark" style="position:absolute;left:0;right:0;bottom:0;height:210px;padding:16px 36px 0;background:#075985">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
          <div class="qr-card"><div class="qr">${qr.whatsapp}</div><strong>Reserve pelo WhatsApp</strong><span>${phone}</span></div>
          <div class="qr-card"><div class="qr">${qr.site}</div><strong>Conheça o site</strong><span>${shortLink}</span></div>
        </div>
        <p style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;font-size:14px;font-weight:700"><span style="display:flex;width:18px">${icons.instagram}</span>${instagram}</p>
      </div>
    </body>`,
  },
);

const pxPerMm = 96 / 25.4;
const temp = await mkdtemp(join(tmpdir(), 'maresol-'));
try {
  for (const piece of pieces) {
    const isPrint = Boolean(piece.widthMm);
    const width = isPrint ? Math.round(piece.widthMm * pxPerMm) : piece.width;
    const height = isPrint ? Math.round(piece.heightMm * pxPerMm) : piece.height;
    const pageCss = isPrint
      ? `@page { size: ${piece.widthMm}mm ${piece.heightMm}mm; margin: 0; } html { -webkit-print-color-adjust: exact; print-color-adjust: exact; } html, body { width: ${piece.widthMm}mm; height: ${piece.heightMm}mm; }`
      : '';
    const target = resolve(outDir, isPrint ? `${piece.file}.png` : piece.file);
    await mkdir(resolve(target, '..'), { recursive: true });
    const htmlPath = join(temp, 'piece.html');
    await writeFile(htmlPath, `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${css(width, height, piece.base)}${piece.extraCss ?? ''}${pageCss}</style></head>${piece.body}</html>`);
    const url = pathToFileURL(htmlPath).href;
    const common = ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', `--user-data-dir=${join(temp, 'profile')}`];
    // O navegador headless às vezes trava no Windows; por isso há tempo-limite e uma nova tentativa.
    const capture = async (args) => {
      for (let attempt = 1; ; attempt += 1) {
        try {
          return await run(browser, [...common, ...args], { timeout: 60_000 });
        } catch (error) {
          if (attempt >= 3) throw error;
        }
      }
    };
    await capture([
      '--hide-scrollbars', `--force-device-scale-factor=${isPrint ? 300 / 96 : 1}`,
      `--window-size=${width},${height}`, `--screenshot=${target}`, url,
    ]);
    if (isPrint) {
      await capture(['--no-pdf-header-footer', `--print-to-pdf=${resolve(outDir, `${piece.file}.pdf`)}`, url]);
    }
    console.log(`✓ ${piece.file}${isPrint ? ' (.png 300 dpi + .pdf)' : ''}`);
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
