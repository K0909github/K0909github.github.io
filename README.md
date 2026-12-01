自己紹介用のWebページを作りました

https://K0909github.github.io

## 構成

- Next.js（App Router・TypeScript）で作り、静的なHTMLとして書き出しています（`next.config.ts` の `output: "export"`）
- スタイルは Tailwind CSS、アニメーションは motion と Canvas
- `main` に push すると GitHub Actions（`.github/workflows/deploy.yml`）がビルドして GitHub Pages に公開します

## 主なファイル

- `app/` … ページ全体（`layout.tsx` にメタ情報、`page.tsx` にセクションの並び、`globals.css` にスタイル）
- `components/` … 各セクションと演出のコンポーネント
- `data/site.ts` … 所属・開発物・実績などの項目
- `lib/messages.ts` … 日本語・英語の文言
- `lib/visuals/` … 背景のニューラルネットワーク・3D の脳・研究テーマのタイルの Canvas 描画
- `public/` … 画像（`images/`）、`sitemap.xml`、`robots.txt`

## 手元で動かす

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # out/ に静的サイトを書き出す
```
