import { defineConfig } from 'astro/config';

const site = process.env.PUBLIC_SITE_URL || 'https://tinatea.github.io';
const base = process.env.PUBLIC_BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'zh-Hant',
    locales: ['zh-Hant', 'ja'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
