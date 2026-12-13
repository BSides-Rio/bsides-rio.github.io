# BSides Rio 2027

O site usa SvelteKit com geração estática. Use Node.js 22.12 ou mais recente na série 22.

- `npm ci` instala as dependências.
- `npm run dev` abre o servidor de desenvolvimento.
- `npm run check` valida os componentes.
- `npm run build` gera as cinco páginas em `build/`.
- `npm run preview` serve a versão de produção localmente.

As páginas ficam em `src/routes` e os componentes compartilhados em `src/lib`.
Os diretórios `static/2025` e `static/2026` são cópias das edições anteriores.
O adaptador copia esses arquivos diretamente para o site final.

Para publicar, configure a origem do GitHub Pages como GitHub Actions.
O fluxo em `.github/workflows/pages.yml` publica a branch `main`.
