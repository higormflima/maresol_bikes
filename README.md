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

Ao alterar telefone, horário, endereço ou links:

1. Atualize `src/data/business.json`.
2. Confira se o mesmo dado aparece diretamente em `src/index.html` (por exemplo, no texto das seções).
3. Execute `npm run check` e `npm run build`.
4. Revise o resultado em `dist/index.html`.

Não incluir quantidade de bicicletas, quantidade de cadeirinhas nem limites não confirmados.

## Visual e imagens

- Os estilos estão em `src/styles/global.css`.
- As artes definitivas são vetoriais e ficam no HTML ou em `public/`.
- `public/favicon.svg` contém o ícone da marca.
- `public/social-card.svg` é usado no compartilhamento em redes e WhatsApp.

Uma futura galeria deve ser criada somente quando houver fotos autorizadas e aprovadas.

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
