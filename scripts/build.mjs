import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const checkOnly = process.argv.includes('--check');
const dist = resolve(root, 'dist');
const siteUrl = 'https://higormflima.github.io/maresol_bikes';

const [template, rawBusiness] = await Promise.all([
  readFile(resolve(root, 'src/index.html'), 'utf8'),
  readFile(resolve(root, 'src/data/business.json'), 'utf8'),
]);

const business = JSON.parse(rawBusiness);
const whatsappUrl = `https://wa.me/${business.contact.whatsappNumber}?text=${encodeURIComponent(business.contact.message)}`;
const values = {
  BUSINESS_NAME: business.name,
  SHORT_NAME: business.shortName,
  SITE_URL: siteUrl,
  DESCRIPTION: business.description,
  ADDRESS: business.address.full,
  HOURS_SHORT: business.hours.short,
  HOURS_DETAILS: business.hours.details,
  WHATSAPP_DISPLAY: business.contact.display,
  WHATSAPP_URL: whatsappUrl,
  WHATSAPP_PLAIN_URL: `https://wa.me/${business.contact.whatsappNumber}`,
  MAPS_URL: business.links.maps,
  YEAR: String(new Date().getFullYear()),
};

let html = template;
for (const [key, value] of Object.entries(values)) {
  html = html.replaceAll(`{{${key}}}`, value);
}

const unresolved = html.match(/\{\{[A-Z_]+\}\}/g);
if (unresolved) {
  throw new Error(`Tokens não resolvidos no HTML: ${[...new Set(unresolved)].join(', ')}`);
}

for (const text of [
  business.contact.whatsappNumber,
  business.links.maps,
  business.address.full,
  'R$ 45',
  'Entrega grátis',
]) {
  if (!html.includes(text)) {
    throw new Error(`Conteúdo obrigatório ausente do HTML: ${text}`);
  }
}

if (!checkOnly) {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await cp(resolve(root, 'public'), dist, { recursive: true });
  await mkdir(resolve(dist, 'styles'), { recursive: true });
  await cp(resolve(root, 'src/styles/global.css'), resolve(dist, 'styles/global.css'));
  await writeFile(resolve(dist, 'index.html'), html);
  await writeFile(resolve(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`);
}

const details = checkOnly
  ? 'Validação concluída.'
  : `Build concluído em ${(await stat(resolve(dist, 'index.html'))).size} bytes de HTML.`;
console.log(details);
