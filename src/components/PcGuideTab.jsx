import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  FileText,
  ExternalLink,
  Download,
  AlertTriangle,
  CheckCircle2,
  Laptop,
  MemoryStick,
  Maximize2,
  ShieldCheck,
  Search,
  Sparkles,
  Cpu
} from 'lucide-react';
import { LAPTOP_MAKERS, LAPTOP_NG_CASES } from '../data/laptops.js';

export function PcGuideTab() {
  const [makerFilter, setMakerFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMakers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LAPTOP_MAKERS.filter((m) => {
      if (makerFilter === 'jp' && !['fujitsu', 'nec', 'dynabook', 'mouse', 'vaio'].includes(m.id)) return false;
      if (makerFilter === 'global' && !['lenovo', 'dell', 'hp', 'asus', 'microsoft', 'apple'].includes(m.id)) {
        return false;
      }
      if (!q) return true;
      return `${m.maker} ${m.company} ${m.series} ${m.summary} ${m.badge}`.toLowerCase().includes(q);
    });
  }, [makerFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* 0. 使い方ガイドPDFバナー */}
      <section className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-200">
            <FileText className="w-3.5 h-3.5" />
            <span>実画面 使い方ガイド（スマホ編 ＋ ノートPC編 PDF）</span>
          </div>
          <h2 className="text-base sm:text-lg font-black tracking-tight">
            Computer Navigator（コンナビ）操作マニュアル＆学習ポイント
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            スマホ・通信プラン編に加え、ノートPCの用途別スペック診断・CPU4大陣営比較・店頭POP即席比較・全11メーカー図鑑・Office重複防止チェックまで実画面付きでまとめています。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="./usage-guide.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-indigo-50 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition"
          >
            <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
            <span>ブラウザでPDFを開く</span>
          </a>
          <a
            href="./usage-guide.pdf"
            download="Computer-Navigator-使い方ガイド.pdf"
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>保存</span>
          </a>
        </div>
      </section>

      {/* 1. ノートPC接客 4大必須チェックリスト */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <MemoryStick className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-amber-700 uppercase">RAM & SSD</span>
              <h3 className="text-sm font-black text-slate-900">メモリ（RAM）16GB標準＆増設不可の罠</h3>
            </div>
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
            <li>
              <strong>WindowsはRAM 16GBが現代の標準</strong>：8GBはOS＋ブラウザ多数タブ＋Zoom＋Officeで詰まりやすく、薄型ノートは後から増設不可（オンボード）が大半です。
            </li>
            <li>
              <strong>Macはユニファイドメモリ効率が高い</strong>：Apple Siliconはメモリ効率が高く動作が軽快（MacBook Air/Proは16GB標準）。ただし入門機<strong>MacBook Neo（A18 Pro）は8GB固定（増設不可）</strong>のため、多重作業や長期ヘビー利用はAir 16GBと比較案内しましょう。
            </li>
            <li>
              <strong>SSDは基本512GB推奨</strong>：256GBはOSと更新ファイルだけで逼迫しやすいため、4〜5年使うなら512GB以上が安心です。
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-emerald-700 uppercase">OFFICE & OS</span>
              <h3 className="text-sm font-black text-slate-900">Microsoft Office 重複購入防止＆OS確認</h3>
            </div>
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
            <li>
              <strong>大学・職場の無料ライセンス確認</strong>：大学生は「Microsoft 365 Education」が無料配布されるケースが多く、Office付属機を買うと2〜3万円のムダになります。
            </li>
            <li>
              <strong>買い切り vs Microsoft 365</strong>：1台永続の買い切り（Home & Business）か、複数端末＆OneDrive 1TB付きのサブスクかを比較案内しましょう。
            </li>
            <li>
              <strong>Mac / Arm版Windowsの事前確認</strong>：学部指定ソフト（Access・CAD等）や古いプリンタ・PCゲームの有無を必ずヒアリングします。
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-sky-200 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
              <Maximize2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-sky-700 uppercase">DISPLAY & WEIGHT</span>
              <h3 className="text-sm font-black text-slate-900">画面サイズ（inch＝対角線長）・縦横比・重量</h3>
            </div>
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
            <li>
              <strong>inchは対角線の長さで単純比較NG</strong>：ノートPCも<strong>16:10</strong>や<strong>3:2（Surface）</strong>は従来の16:9より縦に広く、Word・ExcelやWebの一覧性が段違いです。
            </li>
            <li>
              <strong>持ち運びは13〜14型（1.3kg以下）</strong>、自宅据え置き＆テンキー重視は<strong>15.6〜16型（1.6〜2.0kg）</strong>が鉄板基準。
            </li>
            <li>
              <strong>非光沢（ノングレア）vs 光沢（OLED等）</strong>：書類作業中心なら目が疲れにくい非光沢、映画・写真編集重視なら発色鮮やかなOLEDを比較案内しましょう。
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-indigo-200 p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
              <Laptop className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-indigo-700 uppercase">PORTS & AI PC</span>
              <h3 className="text-sm font-black text-slate-900">端子（USB-C/HDMI/LAN）＆ Copilot+ PC（NPU）</h3>
            </div>
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
            <li>
              <strong>端子チェック</strong>：USB-C（PD充電・映像出力対応）、HDMI、USB-A、有線LANの有無を確認。薄型機は変換ハブが必要になる場合があります。
            </li>
            <li>
              <strong>Copilot+ PC（NPU 40 TOPS以上）の誠実説明</strong>：AI背景ぼかし・ライブ翻訳・セマンティック検索などを省電力でローカル実行できます（クラウドAI自体はNPUなしでも利用可能）。
            </li>
          </ul>
        </div>
      </section>

      {/* 1.5 Copilot+ PC ＆ NPU（AI PC）完全理解ガイド */}
      <section className="bg-white rounded-2xl border border-indigo-200 p-5 shadow-xs space-y-4 text-xs">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full mb-1">
              <Sparkles className="w-3 h-3" />
              <span>2026年 売場必須知識 ／ AI PC・NPU</span>
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-600" />
              Copilot+ PC ＆ NPU（Neural Processing Unit）完全ガイド
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              「NPUって何？」「Copilot+ PCじゃないとAIは使えないの？」と売場で聞かれた際に即答するための整理です
            </p>
          </div>
        </div>

        {/* 3つの頭脳：CPU / GPU / NPU */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1">
            <div className="font-black text-slate-900">① CPU（全体の司令塔）</div>
            <p className="text-slate-600 leading-relaxed">
              OS・Web閲覧・Office・アプリ起動など<strong>普段の万能処理</strong>を担当。文字入力や動作のキビキビ感に直結します。
            </p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 space-y-1">
            <div className="font-black text-sky-950">② GPU（映像・並列計算のプロ）</div>
            <p className="text-slate-700 leading-relaxed">
              3Dゲーム・4K動画書き出し・重いAI画像生成など<strong>大規模な並列計算</strong>を担当。本格用途は専用RTXが必要です。
            </p>
          </div>
          <div className="rounded-xl border border-indigo-300 bg-indigo-50/70 p-3.5 space-y-1">
            <div className="font-black text-indigo-950">③ NPU（AI専用の省電力頭脳）</div>
            <p className="text-slate-700 leading-relaxed">
              <strong>AI推論に特化した超省電力プロセッサ</strong>。Web会議の背景ぼかし・ノイズ除去・リアルタイム字幕翻訳・ローカル検索を、<strong>電池を食わずCPU/GPUを邪魔せずに実行</strong>します。
            </p>
          </div>
        </div>

        {/* Copilot+ PC公式3要件 & 陣営別早見 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 space-y-1.5">
            <div className="font-extrabold text-emerald-950">
              Copilot+ PC（Windows 11）の公式3要件と「TOPS」
            </div>
            <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
              <li>
                <strong>NPU単体 40 TOPS以上</strong>（TOPS＝1秒間に何兆回のAI演算ができるか）
              </li>
              <li>
                <strong>メモリ（RAM）16GB以上</strong> ／ <strong>ストレージ（SSD）256GB以上</strong>
              </li>
              <li>
                <strong>主な対応CPU</strong>：Intel Core Ultra <strong>200V系 / Series 3（300番台）</strong>、AMD <strong>Ryzen AI 400/300系・AI Max</strong>、Qualcomm <strong>Snapdragon X（45 TOPS）/ X2系（80 TOPS）</strong>
              </li>
              <li className="text-amber-900">
                <strong>【超重要トラップ】</strong>Intel Core Ultra <strong>200H/200U系（13 TOPS）</strong>や第1世代100番台（11 TOPS）、旧Ryzen 8000系（16 TOPS）は<strong>NPU内蔵でも40 TOPS未満のためCopilot+ PC対象外</strong>！
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-1.5">
            <div className="font-extrabold text-amber-950">
              クラウドAI vs オンデバイスAI ＆ Apple Intelligence
            </div>
            <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
              <li>
                <strong>ChatGPT・Gemini・Web版CopilotはNPU不要</strong>：クラウド側で処理するため、NPU非搭載PCでも普通に利用できます。
              </li>
              <li>
                <strong>Copilot+ PCならではの強み</strong>：Windowsスタジオエフェクト（視線補正・背景ぼかし）、ライブキャプション翻訳、コクリエイター画像生成、リコール／AI検索、そして<strong>省電力設計による長時間バッテリー</strong>。
              </li>
              <li>
                <strong>Mac（Apple Silicon）</strong>：WindowsのCopilot+ PCとは別陣営ですが、<strong>MacBook Neo（A18 Pro：35 TOPS）〜Air/Pro（M4/M5/M6・M5 Max：38〜52 TOPS級）</strong>の全シリーズで<strong>Apple Intelligence</strong>に対応します。
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-xl bg-slate-900 text-slate-100 px-3.5 py-2.5 leading-relaxed">
          <span className="text-amber-300 font-extrabold">そのまま使える接客フレーズ：</span>
          <span className="ml-1">
            「ChatGPTなどのAIは普通のPCでも使えますが、NPU（40 TOPS以上）を積んだCopilot+ PCは、Web会議の自動補正やリアルタイム翻訳などのAI機能をバッテリー消費を抑えてサクサク動かせるのが強みです。これから4〜5年使うなら将来安心の基準になります」
          </span>
        </div>
      </section>

      {/* 2. よくあるNG接客・落とし穴 8選 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5 text-xs">
        <div>
          <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            新人スタッフがやりがちな NG接客＆正しい言い換え 8選
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            店頭クレーム・ミスマッチを防ぐための必須ロープレ集です
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {LAPTOP_NG_CASES.map((item) => (
            <div key={item.ngTitle} className="rounded-xl border border-slate-200 p-3.5 space-y-2">
              <div className="font-extrabold text-rose-700">{item.ngTitle}</div>
              <p className="text-slate-600 leading-relaxed">{item.whyBad}</p>
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-emerald-950 font-semibold leading-relaxed">
                <span className="text-emerald-700 font-extrabold">◎ 正しい接客：</span>
                {item.goodTalk}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 全11メーカー完全図鑑 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              ノートPC 全11メーカー別 特色＆接客図鑑
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Lenovo・富士通・NEC・Dell・Dynabook・Microsoft・マウス・VAIO・Apple・HP・ASUS を網羅
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="メーカー・シリーズ検索..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs w-48"
              />
            </div>
            {[
              { id: 'ALL', label: `全11社 (${LAPTOP_MAKERS.length})` },
              { id: 'jp', label: '国内系 (5)' },
              { id: 'global', label: '海外・純正系 (6)' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setMakerFilter(f.id)}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  makerFilter === f.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {filteredMakers.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-slate-200 p-4 space-y-2.5 hover:border-indigo-200 transition"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-black text-slate-900">{m.maker}</h4>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                      {m.os}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-indigo-700 mt-0.5">{m.series}</div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-extrabold">
                  {m.badge}
                </span>
              </div>

              <div className="text-[11px] font-bold text-slate-500">
                主な価格帯目安：{m.priceBand} ／ {m.company}
              </div>

              <p className="text-slate-700 leading-relaxed">{m.summary}</p>

              <div className="space-y-1">
                <div className="font-extrabold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>強み・推しポイント</span>
                </div>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700 leading-relaxed">
                  {m.pros.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-2.5 space-y-1 text-amber-950">
                <div className="font-extrabold text-amber-800 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>店頭での注意点</span>
                </div>
                <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
                  {m.cons.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700">
                <strong>おすすめなお客様：</strong>
                {m.recommendFor}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
