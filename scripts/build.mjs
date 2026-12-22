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
const today = new Date().toISOString().slice(0, 10);

const escapeHtml = (text) => text
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const businessId = `${siteUrl}/#negocio`;
const city = {
  '@type': 'City',
  name: business.address.city,
  containedInPlace: { '@type': 'State', name: 'São Paulo' },
};
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['LocalBusiness', 'SportsActivityLocation'],
      '@id': businessId,
      name: business.name,
      alternateName: business.shortName,
      description: business.description,
      url: `${siteUrl}/`,
      telephone: business.contact.phone,
      image: `${siteUrl}/social-card.png`,
      logo: `${siteUrl}/favicon-192.png`,
      address: {
        '@type': 'PostalAddress',
        streetAddress: business.address.street,
        addressLocality: business.address.city,
        addressRegion: business.address.state,
        postalCode: business.address.postalCode,
        addressCountry: 'BR',
      },
      areaServed: city,
      hasMap: business.links.maps,
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: business.hours.opens,
        closes: business.hours.closes,
      },
      priceRange: `${business.pricing.currency} ${business.pricing.amount}`,
      currenciesAccepted: 'BRL',
      knowsLanguage: 'pt-BR',
      makesOffer: business.bikes.map((bike) => ({
        '@type': 'Offer',
        name: `Aluguel de bicicleta ${bike.title.toLowerCase()} — diária`,
        price: `${business.pricing.amount}.00`,
        priceCurrency: 'BRL',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: `${business.pricing.amount}.00`,
          priceCurrency: 'BRL',
          unitCode: 'DAY',
          referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'DAY' },
        },
        itemOffered: {
          '@type': 'Service',
          name: `Aluguel de bicicleta ${bike.title.toLowerCase()} em Caraguatatuba`,
          description: bike.description,
        },
        areaServed: city,
      })),
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#site`,
      url: `${siteUrl}/`,
      name: business.name,
      inLanguage: 'pt-BR',
      publisher: { '@id': businessId },
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#perguntas-frequentes`,
      inLanguage: 'pt-BR',
      about: { '@id': businessId },
      mainEntity: business.faq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  ],
};

const faqItems = business.faq.map(({ question, answer }) => `
            <details class="faq-item">
              <summary><h3>${escapeHtml(question)}</h3></summary>
              <p>${escapeHtml(answer)}</p>
            </details>`).join('');

const neighborhoods = business.serviceArea.neighborhoods
  .map((name) => `<li>${escapeHtml(name)}</li>`)
  .join('');

const values = {
  BUSINESS_NAME: business.name,
  SHORT_NAME: business.shortName,
  SITE_URL: siteUrl,
  DESCRIPTION: escapeHtml(business.description),
  ADDRESS: business.address.full,
  HOURS_SHORT: business.hours.short,
  HOURS_DETAILS: business.hours.details,
  WHATSAPP_DISPLAY: business.contact.display,
  WHATSAPP_URL: whatsappUrl,
  WHATSAPP_PLAIN_URL: `https://wa.me/${business.contact.whatsappNumber}`,
  PHONE_TEL: `tel:${business.contact.phone.replace(/[^\d+]/g, '')}`,
  MAPS_URL: business.links.maps,
  SERVICE_AREA: escapeHtml(business.serviceArea.summary),
  NEIGHBORHOODS: neighborhoods,
  FAQ_ITEMS: faqItems,
  STRUCTURED_DATA: JSON.stringify(structuredData, null, 2).replaceAll('<', '\\u003c'),
  YEAR: String(new Date().getFullYear()),
};

let html = template;
for (const [key, value] of Object.entries(values)) {
  html = html.replaceAll(`{{${key}}}`, () => value);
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
  '<h1>Aluguel de bicicletas',
  'social-card.png',
  'tel:+',
]) {
  if (!html.includes(text)) {
    throw new Error(`Conteúdo obrigatório ausente do HTML: ${text}`);
  }
}

for (const asset of ['social-card.png', 'favicon-192.png', 'apple-touch-icon.png']) {
  await stat(resolve(root, 'public', asset)).catch(() => {
    throw new Error(`Arquivo obrigatório ausente em public/: ${asset}`);
  });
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
    <lastmod>${today}</lastmod>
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
