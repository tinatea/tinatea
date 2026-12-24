import { defineConfig } from 'astro/config';

const site = process.env.PUBLIC_SITE_URL || 'https://example.com';

export default defineConfig({
  site,
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'zh-Hant',
    locales: ['zh-Hant', 'ja'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
