# Mar e Sol — landing page

Landing page estática, responsiva e mobile-first para a Mar e Sol Aluguel de Bicicletas.

## Desenvolvimento

O projeto usa apenas HTML, CSS e módulos nativos do Node.js. Não possui dependências que precisem ser instaladas.

Requisitos:

- Node.js 20 ou superior.

Comandos:

```bash
npm run check
npm run build
npm run dev
```

O servidor local fica em `http://localhost:4321`. Os arquivos publicados são gerados em `dist/`.

## Conteúdo

Os dados estruturados do negócio ficam em `src/data/business.json`. O texto e a ordem das seções ficam em `src/index.html`.

O build (`scripts/build.mjs`) gera a partir de `business.json`:

- o JSON-LD do `<head>` (`LocalBusiness`, `WebSite` e `FAQPage`);
- a lista de bairros atendidos (`serviceArea`) na seção de entrega;
- as perguntas frequentes (`faq`), exibidas na página e no JSON-LD;
- o link `tel:` do telefone e o `sitemap.xml` com `lastmod`.

Ao alterar telefone, horário, endereço ou links:

1. Atualize `src/data/business.json`.
2. Confira se o mesmo dado aparece diretamente em `src/index.html` (por exemplo, no texto das seções) e nas respostas do `faq`.
3. Execute `npm run check` e `npm run build`.
4. Revise o resultado em `dist/index.html`.

Não incluir quantidade de bicicletas, quantidade de cadeirinhas nem limites não confirmados.

## SEO

- Palavra-chave principal: "aluguel de bicicletas em Caraguatatuba". Ela deve continuar no `<title>`, no `<h1>` e na meta description.
- Use variações naturais no texto: alugar bicicleta, aluguel de bike, locação de bicicletas, orla, ciclovia, Litoral Norte de SP.
- Valide o JSON-LD no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results) após cada mudança relevante.

## Visual e imagens

- Os estilos estão em `src/styles/global.css`.
- As artes definitivas são vetoriais e ficam no HTML ou em `public/`.
- `public/favicon.svg` contém o ícone da marca; `favicon-192.png` e `apple-touch-icon.png` são versões PNG dele.
- `public/social-card.png` (1200×630) é usado no compartilhamento em redes e WhatsApp, que não exibem SVG. Ao alterar `social-card.svg`, gere novamente o PNG (por exemplo, com uma captura do navegador em 1200×630).

Uma futura galeria deve ser criada somente quando houver fotos autorizadas e aprovadas.

## Materiais de divulgação

A pasta `marketing/` guarda as artes para Instagram, Perfil da Empresa no Google e impressão (cartão de visitas e flyer A5). Ela **não** é publicada no site: o deploy envia apenas `dist/`.

- `marketing/render.mjs` gera todas as artes a partir de `src/data/business.json`, com o mesmo visual do site. Use `npm run materiais` (precisa do Edge ou Chrome instalado; outro navegador pode ser indicado em `BROWSER_PATH`).
- `marketing/imagens/` contém o resultado: PNGs para redes sociais e PDFs com 3 mm de sangria para a gráfica.
- `marketing/qr/` contém os QR codes do site (link curto) e do WhatsApp.
- `marketing/LEIA-ME.txt` traz as legendas e instruções de uso para os proprietários.
- Nas artes do Google, use só o link completo do site; o link curto `tinyurl.com/maresolbikes` aparece apenas nas artes do Instagram e nos impressos.

## GitHub Pages

O workflow `.github/workflows/deploy.yml` cria o site e publica `dist/` sempre que houver um push para `main`.

Antes do primeiro deploy, o repositório precisa estar com GitHub Pages configurado para usar **GitHub Actions**. A URL provisória é:

`https://higormflima.github.io/maresol_bikes/`

Quando houver um domínio definitivo:

1. Confirmar a URL final.
2. Atualizar `siteUrl` em `scripts/build.mjs`.
3. Atualizar `Sitemap` em `public/robots.txt`.
4. Configurar o domínio e DNS somente com autorização.

## Conteúdo a revisar antes da publicação

- Textos e identidade visual pela proprietária.
- URL final e configuração do GitHub Pages.
- Teste real do WhatsApp em celular.
- Funcionamento do link do Google Maps.
- Revisão mobile e desktop do endereço publicado.
