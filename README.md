# 台北・東京

台灣・日本雙語獨立系統開發與品牌網站設計  
日台バイリンガル Web制作・業務システム開発

懂產品體驗的工程夥伴，也是能直接與日本溝通的數位工作室。  
プロダクト体験を設計し、日本語でそのまま話せる開発パートナー。

我們結合 UX 產品設計、AI 協作全端開發與商務日語對接，協助在台日商、出海日本的品牌與成長中團隊，把想法迅速變成好用的網站與專屬系統。

UX設計・AI協業によるフルスタック開発・ビジネス日本語窓口を組み合わせ、在台日系企業や日本進出を目指すブランドのWebサイト・業務システムを形にします。

## 服務 / サービス

- 品牌雙語官網　／　ブランドのバイリンガル公式サイト
- 客製業務系統　／　業務システム開発
- AI 工作流自動化　／　AIワークフロー自動化

## 作品 / 制作事例

公開案例準備中。網站作品區塊會在案例加入後自動顯示。  
公開事例は準備中です。事例を追加すると、サイト上に制作欄が表示されます。

- 繁體中文：`/`
- 日本語：`/ja/`

## Repository

這是工作室的雙語名片網站，以 Astro 靜態建置。

| Path | 說明 |
| --- | --- |
| `src/pages/index.astro` | 繁體中文首頁 |
| `src/pages/ja/index.astro` | 日本語首頁 |
| `src/content/cases/zh-tw/` | 繁中作品案例 |
| `src/content/cases/ja/` | 日文作品案例 |
| `functions/api/contact.ts` | 聯絡表單（Cloudflare Pages Functions） |
| `public/` | 靜態資產與分享圖 |

## Local development

```bash
npm install
npm run dev
npm run build
```

`npm run build` 會輸出靜態檔到 `dist/`。正式網址請以 `PUBLIC_SITE_URL` 設定；若部署在子路徑，請同時設定 `PUBLIC_BASE_PATH`（例如 GitHub Pages 預覽為 `/tinatea`）。根網域或 Cloudflare Pages 可維持預設 `/`。
