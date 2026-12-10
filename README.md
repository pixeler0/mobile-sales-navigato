# Mobile Navigator（モバナビ）

新人携帯販売スタッフの学習・ロープレ向けに、**通信プラン試算（9キャリア・44プラン）** と **端末診断・ベンチマーク比較（全49機種・公式画像内蔵）** を専用ページ構成でまとめた React + Vite Web アプリです。

## 主な機能

- **通信プラン診断**：ワンタップ想定ケース、データ容量・家族/光/カード/学割・増量OP自動判定、キャリア一括絞り込み、期間別料金タイムライン表示
- **端末診断・比較**：OS横断ベンチマーク（`Geekbench 6`・`3DMark Wild Life Extreme`）、バッテリー容量・公称駆動目安、OSサポート終了時期、最大10機種横並び比較
- **全機種一覧・ガイド・提案メモ**：機種検索・新規端末追加・画像差し替え、ロープレ振り返り・学習コピー対応の提案まとめメモ
- **使い方ガイドPDF**：アプリ内の「使い方PDF」ボタンまたは `/usage-guide.pdf` で閲覧可能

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
