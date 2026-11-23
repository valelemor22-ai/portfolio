import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL ?? 'https://valentino-lemor.pages.dev';

export default defineConfig({
  output: 'static',
  site,
  trailingSlash: 'always',
  prefetch: false,
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  markdown: {
    syntaxHighlight: false,
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
