# 携帯販売員向け プラン＆端末統合ナビゲーター

店頭でのスマホ接客向けに、**通信プラン試算（9キャリア・44プラン）** と **端末診断・ベンチマーク比較（全49機種・公式画像内蔵）** を1画面に統合した React + Vite Web アプリです。

## 主な機能

- **窓口セット見積**：ワンタップ想定ケース（6パターン）、データ容量・家族/光/カード/学割・増量OP自動判定、1〜7カ月目 / 8〜12カ月目 / 2年目以降の期間別料金表示、お客様向け提案メモのコピー機能
- **残価設定・一括予算フィルターなし設計**：複雑な返却条件を選ばせず、SIMフリー参考価格で端末レンジ感を直感案内
- **OS横断ベンチマーク比較**：AnTuTu だけでなく `Geekbench 6 (Single / Multi)` と `3DMark Wild Life Extreme (Peak / 安定率%)` で iPhone と Android を公平に比較
- **全機種一覧・プランマスター管理**：機種検索・新規端末追加・画像差し替え、スプレッドシート編集および Google スプレッドシート CSV 同期対応
- **新人スタッフ向け操作マニュアル（スライド形式）**：Vercel 公開時は `/manual.html` で閲覧・PDF印刷可能

## ローカル開発・ビルド

```bash
npm install
npm run dev        # 開発サーバー起動 (port 4173)
npm run lint       # oxlint チェック
node --test tests/engines.test.mjs  # 計算エンジン単体テスト
npm run build      # dist/ へ本番ビルド
```

## Vercel デプロイ手順（GitHub連携）

1. 本リポジトリを GitHub へプッシュします。
2. [Vercel (New Project)](https://vercel.com/new) で対象リポジトリを **Import** します。
3. `vercel.json` により Framework Preset (`Vite`)・Build Command (`npm run build`)・Output Directory (`dist`) が自動認識されるため、そのまま **Deploy** を押すと公開URL（`https://...vercel.app`）が発行されます。
   - `/` : アプリ本体
   - `/manual.html` : 新人スタッフ向け操作マニュアル（全10枚スライド）
