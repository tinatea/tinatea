import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4321';
const artifacts = '/opt/cursor/artifacts';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function overflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
    };
  });
}

async function fontsOnPage(page) {
  return page.evaluate(() => {
    const faces = [...document.fonts].map((font) => font.family);
    const html = getComputedStyle(document.documentElement);
    return {
      faces: [...new Set(faces)],
      serif: html.getPropertyValue('--font-serif').trim(),
      sans: html.getPropertyValue('--font-sans').trim(),
    };
  });
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/local/bin/google-chrome',
  headless: true,
});

await mkdir(artifacts, { recursive: true });

const results = [];

async function checkLocale(path, expected) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const response = await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
  assert(response?.ok(), `${path} did not return 200`);

  const lang = await page.locator('html').getAttribute('lang');
  assert(lang === expected.lang, `${path} lang is ${lang}`);

  const title = await page.title();
  assert(title === expected.title, `${path} title mismatch`);

  const description = await page.locator('meta[name="description"]').getAttribute('content');
  assert(description === expected.description, `${path} description mismatch`);

  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  assert(canonical === expected.canonical, `${path} canonical is ${canonical}`);

  const hreflangs = await page.$$eval('link[rel="alternate"][hreflang]', (links) =>
    Object.fromEntries(links.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')])),
  );
  assert(hreflangs['zh-Hant'] === 'https://tinatea.github.io/', `${path} missing zh-Hant hreflang`);
  assert(hreflangs.ja === 'https://tinatea.github.io/ja/', `${path} missing ja hreflang`);
  assert(hreflangs['x-default'] === 'https://tinatea.github.io/', `${path} missing x-default hreflang`);

  const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
  const twitterCard = await page.locator('meta[name="twitter:card"]').getAttribute('content');
  assert(ogImage === expected.ogImage, `${path} og:image is ${ogImage}`);
  assert(twitterCard === 'summary_large_image', `${path} twitter card is ${twitterCard}`);

  const furiganaCount = await page.locator('#furigana').count();
  assert(furiganaCount === expected.furigana, `${path} furigana field count ${furiganaCount}`);

  const workCount = await page.locator('#work').count();
  assert(workCount === 0, `${path} portfolio section should be hidden`);

  const fontInfo = await fontsOnPage(page);
  for (const family of expected.fonts) {
    assert(
      fontInfo.serif.includes(family) || fontInfo.sans.includes(family) || fontInfo.faces.includes(family),
      `${path} missing font ${family}: ${JSON.stringify(fontInfo)}`,
    );
  }
  for (const banned of expected.bannedFonts) {
    assert(
      !fontInfo.serif.includes(banned) && !fontInfo.sans.includes(banned) && !fontInfo.faces.includes(banned),
      `${path} unexpectedly loaded ${banned}`,
    );
  }

  const desktopOverflow = await overflow(page);
  assert(
    desktopOverflow.scrollWidth <= desktopOverflow.clientWidth + 1,
    `${path} desktop overflow ${JSON.stringify(desktopOverflow)}`,
  );

  await page.screenshot({
    path: `${artifacts}/${expected.desktopShot}`,
    fullPage: true,
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle' });
  const mobileOverflow = await overflow(page);
  assert(
    mobileOverflow.scrollWidth <= mobileOverflow.clientWidth + 1,
    `${path} mobile overflow ${JSON.stringify(mobileOverflow)}`,
  );

  const taglineVisible = await page.locator('.vertical-tagline').evaluate((el) => {
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
  assert(!taglineVisible, `${path} vertical tagline should hide on mobile`);

  await page.screenshot({
    path: `${artifacts}/${expected.mobileShot}`,
    fullPage: true,
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.reload({ waitUntil: 'networkidle' });

  const egg = page.locator('[data-egg-toggle]');
  await egg.click();
  const eggOpen = await page.locator('[data-egg-note]').evaluate((el) => !el.hidden && el.classList.contains('is-open'));
  assert(eggOpen, `${path} easter egg did not open`);
  const eggText = await page.locator('[data-egg-note]').innerText();
  assert(eggText.includes(expected.eggSnippet), `${path} easter egg text mismatch`);
  await egg.click();
  const eggClosed = await page.locator('[data-egg-note]').evaluate((el) => el.hidden);
  assert(eggClosed, `${path} easter egg did not close`);

  if (expected.furigana) {
    await page.fill('#name', '山田太郎');
    await page.fill('#furigana', 'やまだたろう');
    await page.fill('#email', 'taro@example.com');
    await page.check('input[name="inquiry"][value="chat"]');
    await page.fill('#message', 'まずは相談したいです。');
    await page.click('button[type="submit"]');
    const katakanaError = await page.locator('[data-error-for="furigana"]').innerText();
    assert(katakanaError.includes('全角カタカナ'), `${path} katakana validation missing`);
    await page.fill('#furigana', 'ヤマダ タロウ');
  } else {
    await page.fill('#name', '王小明');
    await page.fill('#email', 'ming@example.com');
    await page.check('input[name="inquiry"][value="chat"]');
    await page.fill('#message', '想先聊聊評估。');
  }

  await page.click('button[type="submit"]');
  await page.waitForSelector('#form-status.is-visible');
  const statusTitle = await page.locator('[data-status-title]').innerText();
  const replyBody = await page.locator('[data-auto-reply-body]').innerText();
  assert(statusTitle === expected.previewTitle, `${path} preview title ${statusTitle}`);
  assert(replyBody.includes(expected.replySnippet), `${path} auto-reply preview missing`);
  assert(await page.locator('[data-auto-reply]').evaluate((el) => !el.hidden), `${path} auto-reply hidden`);

  results.push({ path, desktopOverflow, mobileOverflow, lang, fonts: fontInfo });
  await page.close();
}

try {
  await checkLocale('/', {
    lang: 'zh-Hant',
    title: '懂產品體驗的工程夥伴，也是能直接與日本溝通的數位工作室。',
    description:
      '我們結合 UX 產品設計、AI 協作全端開發與商務日語對接，協助在台日商、出海日本的品牌與成長中團隊，把想法迅速變成好用的網站與專屬系統。',
    canonical: 'https://tinatea.github.io/',
    ogImage: 'https://tinatea.github.io/og-zh.png',
    furigana: 0,
    fonts: ['Noto Serif TC', 'Noto Sans TC'],
    bannedFonts: ['Noto Serif JP', 'Noto Sans JP'],
    desktopShot: 'zh-desktop.png',
    mobileShot: 'zh-mobile.png',
    eggSnippet: '謝謝你慢慢讀到這裡',
    previewTitle: '靜態預覽模式',
    replySnippet: '謝謝你來信',
  });

  await checkLocale('/ja/', {
    lang: 'ja',
    title: 'プロダクト体験を設計し、日本語でそのまま話せる開発パートナー。',
    description:
      'UX設計・AI協業によるフルスタック開発・ビジネス日本語窓口を組み合わせ、在台日系企業や日本進出を目指すブランドのWebサイト・業務システムを、少人数ならではの機動力で形にします。',
    canonical: 'https://tinatea.github.io/ja/',
    ogImage: 'https://tinatea.github.io/og-ja.png',
    furigana: 1,
    fonts: ['Noto Serif JP', 'Noto Sans JP'],
    bannedFonts: ['Noto Serif TC', 'Noto Sans TC'],
    desktopShot: 'ja-desktop.png',
    mobileShot: 'ja-mobile.png',
    eggSnippet: 'ここまで読んでくださり',
    previewTitle: '静的プレビューモード',
    replySnippet: 'このたびはお問い合わせいただき',
  });

  console.log(JSON.stringify({ ok: true, results }, null, 2));
} finally {
  await browser.close();
}
