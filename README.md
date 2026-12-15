# Computer Navigator（コンナビ）

新人販売スタッフの学習・ロープレ向けに、**スマホ・通信プラン（9キャリア44プラン × 全51機種）** と **ノートPC販売ツール（主要CPU 32種［Core Ultra Series 3・Ryzen AI 400/Max・Ryzen 7/9・M6/Neo・Snapdragon X2含む］・Copilot+ PC/NPU解説・店頭POP即席比較・全11メーカー図鑑）** をモード切替で統合した React + Vite Web アプリです。

## 主な機能

- **📱 スマホ・通信モード**：通信プラン診断（キャリア一括絞り込み・料金推移）、全51機種端末診断＆OS横断ベンチマーク比較（電池持ち・OSサポート終了時期・最大10機種横並び比較）、全機種一覧・ガイド・提案メモ
- **💻 ノートPCモード**：用途ヒアリング→推奨スペック診断（最低ライン／4〜5年快適ライン・Office重複購入防止）、Intel/AMD/Apple/Snapdragon X CPU横並び比較、売場プライスカードの店頭POP即席比較（6軸レーダー＆自動落とし穴アラート）、全11メーカー図鑑（Lenovo/富士通/NEC/Dell/Dynabook/Microsoft/マウス/VAIO/Apple/HP/ASUS）
- **使い方ガイドPDF**：アプリ内の「使い方PDF」ボタンまたは `/usage-guide.pdf` でスマホ編＋ノートPC編を閲覧可能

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
