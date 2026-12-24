import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

const cards = [
  {
    file: 'og-zh.png',
    lang: 'zh-Hant',
    serif: 'Noto Serif TC',
    sans: 'Noto Sans TC',
    serifFile: path.join(
      root,
      'node_modules/@fontsource/noto-serif-tc/files/noto-serif-tc-chinese-traditional-500-normal.woff',
    ),
    serifLatinFile: path.join(
      root,
      'node_modules/@fontsource/noto-serif-tc/files/noto-serif-tc-latin-500-normal.woff',
    ),
    sansFile: path.join(
      root,
      'node_modules/@fontsource/noto-sans-tc/files/noto-sans-tc-chinese-traditional-400-normal.woff',
    ),
    sansLatinFile: path.join(
      root,
      'node_modules/@fontsource/noto-sans-tc/files/noto-sans-tc-latin-400-normal.woff',
    ),
    kicker: '台北・東京｜數位產品與台日雙語開發',
    title: '懂產品體驗的工程夥伴，也是能直接與日本溝通的數位工作室。',
    foot: '2026 Q1 開放名額：IT 夥伴訂閱 1 席・客製專案 1 案',
  },
  {
    file: 'og-ja.png',
    lang: 'ja',
    serif: 'Noto Serif JP',
    sans: 'Noto Sans JP',
    serifFile: path.join(
      root,
      'node_modules/@fontsource/noto-serif-jp/files/noto-serif-jp-japanese-500-normal.woff',
    ),
    serifLatinFile: path.join(
      root,
      'node_modules/@fontsource/noto-serif-jp/files/noto-serif-jp-latin-500-normal.woff',
    ),
    sansFile: path.join(
      root,
      'node_modules/@fontsource/noto-sans-jp/files/noto-sans-jp-japanese-400-normal.woff',
    ),
    sansLatinFile: path.join(
      root,
      'node_modules/@fontsource/noto-sans-jp/files/noto-sans-jp-latin-400-normal.woff',
    ),
    kicker: '台北・東京｜デジタルプロダクト＆日台バイリンガル開発',
    title: 'プロダクト体験を設計し、<br>日本語でそのまま話せる<br>開発パートナー。',
    foot: '2026年Q1 受付枠：月額ITパートナー 1社・受託制作 1案件',
  },
];

function html(card) {
  return `<!doctype html>
<html lang="${card.lang}">
  <head>
    <meta charset="utf-8" />
    <style>
      @font-face {
        font-family: '${card.serif}';
        src: url('file://${card.serifFile}') format('woff');
        font-weight: 500;
      }
      @font-face {
        font-family: '${card.serif}';
        src: url('file://${card.serifLatinFile}') format('woff');
        font-weight: 500;
      }
      @font-face {
        font-family: '${card.sans}';
        src: url('file://${card.sansFile}') format('woff');
        font-weight: 400;
      }
      @font-face {
        font-family: '${card.sans}';
        src: url('file://${card.sansLatinFile}') format('woff');
        font-weight: 400;
      }
      html, body {
        margin: 0;
        width: 1200px;
        height: 630px;
        background: #F7F4EE;
        color: #1C1B19;
      }
      .frame {
        box-sizing: border-box;
        width: 1200px;
        height: 630px;
        padding: 56px 64px;
        border: 18px solid #F7F4EE;
        outline: 1px solid rgba(110, 106, 99, 0.28);
        outline-offset: -36px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .kicker {
        font-family: '${card.sans}', sans-serif;
        font-size: 22px;
        letter-spacing: 0.12em;
        color: #6E6A63;
      }
      h1 {
        margin: 28px 0 0;
        max-width: 18em;
        font-family: '${card.serif}', serif;
        font-weight: 500;
        font-size: 48px;
        line-height: 1.45;
        letter-spacing: 0.02em;
      }
      .foot {
        display: flex;
        align-items: center;
        gap: 12px;
        font-family: '${card.sans}', sans-serif;
        font-size: 20px;
        color: #6E6A63;
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #A63D2F;
      }
    </style>
  </head>
  <body>
    <div class="frame">
      <div>
        <div class="kicker">${card.kicker}</div>
        <h1>${card.title}</h1>
      </div>
      <div class="foot"><span class="dot"></span><span>${card.foot}</span></div>
    </div>
  </body>
</html>`;
}

await mkdir(publicDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/local/bin/google-chrome',
  headless: true,
  args: ['--allow-file-access-from-files'],
});

for (const card of cards) {
  const tmp = path.join(root, `.og-${card.file}.html`);
  await writeFile(tmp, html(card), 'utf8');
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.goto(`file://${tmp}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(publicDir, card.file), type: 'png' });
  await page.close();
}

await browser.close();
console.log('Wrote public/og-zh.png and public/og-ja.png');
