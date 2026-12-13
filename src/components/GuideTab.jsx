import React from 'react';
import {
  BookOpen,
  Cpu,
  Flame,
  Gauge,
  CheckCircle2,
  AlertTriangle,
  Scale,
  UserCheck,
  FileText,
  ExternalLink,
  Download,
  ShieldCheck,
  MemoryStick,
  Smartphone,
  Maximize2
} from 'lucide-react';
import { BENCHMARK_EXPLAINER, MAKER_GUIDE_INFO } from '../data/carriers.js';

export function GuideTab({ allDevices, onLoadPresetCompare }) {
  const byId = (id) => allDevices.find((d) => d.id === id);

  const spotlightScenarios = [
    {
      title: 'ケース①：お客様「iPhoneってAndroidよりAnTuTu低いけど遅いの？」',
      badge: 'iOS vs Android CPU実力比較',
      devices: ['iphone_17e', 'iphone_16', 'galaxy_s26'].map(byId).filter(Boolean),
      takeaway:
        'AnTuTu総合はGalaxy S26(318万)が上ですが、OS共通尺度Geekbench 6シングルを見るとiPhone 17e(A19)が3,595点でGalaxy S26(3,605点)と完全に並び、1世代前のiPhone 16(3,300点)を上回ります。アプリの起動や日常動作は同等以上に爆速です。',
      presetIds: ['iphone_17e', 'iphone_16', 'galaxy_s26', 'iphone_17']
    },
    {
      title: 'ケース②：お客様「薄型のiPhone AirとPro Max、ゲームだとどれだけ違う？」',
      badge: '3DMark WLE ピーク vs 熱持続率',
      devices: ['iphone_18_promax', 'iphone_17', 'iphone_air'].map(byId).filter(Boolean),
      takeaway:
        'iPhone Airは瞬間ピーク3DMark WLE 5,105点と高い一方、厚さ5.64mm筐体のため20分連続負荷で安定率61%（持続約3,114点）まで落ちます。長時間ゲームならiPhone 17（安定76%/持続3,914）やPro Max（安定79%/持続6,274）が安心です。',
      presetIds: ['iphone_18_promax', 'iphone_17', 'iphone_air']
    },
    {
      title: 'ケース③：お客様「Pixelやarrowsの安価版で重い3Dゲームも大丈夫？」',
      badge: 'AnTuTu総合点トリック見抜き',
      devices: ['pixel_11', 'arrows_alpha2', 'arrows_we3'].map(byId).filter(Boolean),
      takeaway:
        'Pixel 11はAI特化のため総合193万でも3DMark WLEは約3,260点（S26の約半分）。一方、arrows Alpha 2は8万円台ながらWLE 3,079点・安定85%でPixelに迫る実力。逆にarrows We3は総合61万でもWLE 380点のため2D・SNS向けとご案内するのが的確です。',
      presetIds: ['pixel_11', 'arrows_alpha2', 'arrows_we3', 'aquos_sense11']
    }
  ];

  return (
    <div className="space-y-6">
      {/* 0. 実画面 使い方ガイド（PDF） */}
      <section className="bg-linear-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-200">
            <FileText className="w-3.5 h-3.5" />
            <span>実画面 使い方ガイド（スマホ編 ＋ ノートPC編 PDF）</span>
          </div>
          <h2 className="text-base sm:text-lg font-black tracking-tight">
            Computer Navigator（コンナビ）操作マニュアル＆学習ポイント
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            新人スタッフの学習・ロープレ向けに、スマホ（通信プラン診断・OS更新期間・RAM/ROM・iOSのRAM効率・画面サイズinch・かんたんモードvsシニアスマホ）とノートPC（推奨スペック診断・CPU比較・店頭POP比較・全11メーカー図鑑）を実画面付きで解説しています。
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
            <span>PDFを開く</span>
          </a>
          <a
            href="./usage-guide.pdf"
            download="ComputerNavigator_使い方ガイド.pdf"
            className="px-3.5 py-2.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>保存</span>
          </a>
        </div>
      </section>

      {/* 1. OS横断ベンチマーク接客マニュアル */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div>
          <span className="text-xs font-extrabold text-indigo-700 uppercase tracking-wider">
            CROSS-OS BENCHMARK PLAYBOOK
          </span>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            iPhone (iOS) と Android をフェアに比較説明する3つの指標
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            店頭でよく聞かれる「iPhoneとAndroid、どっちが性能いいの？」に数値根拠で即答できます。
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          {BENCHMARK_EXPLAINER.map((item, idx) => {
            const Icon = idx === 0 ? Cpu : idx === 1 ? Flame : Gauge;
            return (
              <div
                key={idx}
                className="bg-slate-50 rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-2.5 text-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900 flex items-center gap-1.5 text-sm">
                      <Icon className="w-4 h-4 text-indigo-600 shrink-0" />
                      {item.metric}
                    </span>
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-extrabold">
                    {item.scope}
                  </span>
                  <p className="text-slate-700 leading-relaxed">{item.meaning}</p>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-emerald-950 font-semibold leading-relaxed">
                    <strong>接客フレーズ:</strong> {item.salesTip}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">{item.thresholds}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 1.5. 端末選びの3大基礎知識（OS更新期間・RAM vs ROM・画面サイズinch） */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-indigo-200 p-5 shadow-xs space-y-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider">
                OS SUPPORT LIFECYCLE
              </span>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                OS更新期間（サポート終了時期）が重要な理由
              </h3>
            </div>
          </div>
          <p className="text-slate-700 leading-relaxed">
            スマホの「実質寿命」は故障だけでなく、<strong>OS・セキュリティ更新がいつまで続くか</strong>で決まります。更新が終了した端末には次のリスクが生じます。
          </p>
          <ul className="space-y-1.5 text-slate-700 list-disc pl-4 leading-relaxed">
            <li>
              <strong>セキュリティの脆弱性</strong>：ウイルスや不正アクセスの修正が止まり、ネット銀行・キャッシュレス決済の利用リスクが高まります。
            </li>
            <li>
              <strong>主要アプリの非対応化</strong>：LINE・銀行アプリ・マイナンバー関連などは古いOSを順次サポート終了するため、本体が動いても使えなくなります。
            </li>
            <li>
              <strong>長期利用の実質コスパ</strong>：本体価格が安くてもサポート残りが2〜3年だと買い替えが早まります。長く安心して使いたい方には、<strong>Pixel／Galaxy（最長7年）・iPhone（約6〜7年目安）・Xperia（6年）・AQUOS（5〜6年）</strong>などの長期サポート機を案内するのが的確です。
            </li>
          </ul>
          <div className="bg-indigo-50 border border-indigo-200/80 rounded-xl p-2.5 text-indigo-950 font-semibold leading-relaxed">
            <strong>接客フレーズ：</strong>「本体価格だけでなく、何年安全に使えるかも大切です。この機種は2033年頃までOS・セキュリティ更新が続くため、4〜5年長く使っても安心です」
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs space-y-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <MemoryStick className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-amber-700 uppercase tracking-wider">
                RAM vs ROM FUNDAMENTALS
              </span>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                ROMより「RAM」が重要な理由（主記憶装置 vs 補助記憶装置）
              </h3>
            </div>
          </div>
          <p className="text-slate-700 leading-relaxed">
            店頭では写真やアプリが入る<strong>ROM（保存容量：128GB/256GB等）</strong>ばかりに目が向きがちですが、コンピュータの本来の役割は大きく異なります。
          </p>
          <ul className="space-y-1.5 text-slate-700 list-disc pl-4 leading-relaxed">
            <li>
              <strong>RAM＝主記憶装置（作業机）</strong>：アプリを同時に動かす作業スペース。<strong>後から増設できない</strong>ため、不足するとアプリの強制終了・切り替え時の再読み込み・数年後のOS更新時の重さに直結します。
            </li>
            <li>
              <strong>ROM＝補助記憶装置（倉庫）</strong>：写真やデータを置いておく保存場所。クラウド（iCloud / Googleフォト）やmicroSDで後からでも補えます。
            </li>
            <li>
              <strong>確認の目安</strong>：長く快適に使うなら、Androidは<strong>8GB〜12GB以上</strong>（4GB機はライト用途向け）を基準に比較表の黄色ハイライトで確認しましょう。
            </li>
            <li>
              <strong>iOS（iPhone）はRAMが少なくても高性能</strong>：Appleはハード・OS・メモリ管理を一体設計しているため効率が非常に高く、<strong>iOSはAndroidより比較的少ないRAM容量でも高いパフォーマンスと滑らかな動作を発揮</strong>します。iPhoneとAndroidを単純なRAM数値だけで比べないのが接客のコツです。
            </li>
          </ul>
          <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-2.5 text-amber-950 font-semibold leading-relaxed">
            <strong>接客フレーズ：</strong>「ROMは写真をしまう倉庫なので後からクラウドでも増やせますが、RAMは作業机の広さで後から増やせません。AndroidはRAM容量に余裕がある機種が安心で、iPhoneはiOSの効率が高いため比較的少ないRAMでもサクサク動きます」
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-sky-200 p-5 shadow-xs space-y-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
              <Maximize2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-sky-700 uppercase tracking-wider">
                DISPLAY SIZE FUNDAMENTALS
              </span>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                画面サイズ（inch）は対角線の長さ＝単純比較できない理由
              </h3>
            </div>
          </div>
          <p className="text-slate-700 leading-relaxed">
            スペック表の「6.3 inch」「6.7 inch」は<strong>画面の対角線の長さ（1 inch ≒ 2.54cm）</strong>を表すため、インチ数だけで実際の見やすさや本体の大きさを単純比較はできません。
          </p>
          <ul className="space-y-1.5 text-slate-700 list-disc pl-4 leading-relaxed">
            <li>
              <strong>縦横比（アスペクト比）で面積が変わる</strong>：同じインチ数でも、細長い画面（20:9・21:9等）は横幅が狭く表示面積が小さくなり、正方形に近い画面（折りたたみ機等）は面積が広くなります。
            </li>
            <li>
              <strong>ベゼル（縁）と持ちやすさの違い</strong>：画面周りの縁の細さや角の丸みにより、インチ数が大きくても本体の横幅がスリムで握りやすい機種があります。
            </li>
            <li>
              <strong>確認のポイント</strong>：インチ数だけで判断せず、比較表の<strong>本体サイズ（横幅mm×高さ）と重量（g）</strong>をあわせて案内しましょう。
            </li>
          </ul>
          <div className="bg-sky-50 border border-sky-200/80 rounded-xl p-2.5 text-sky-950 font-semibold leading-relaxed">
            <strong>接客フレーズ：</strong>「◯インチは画面の斜め（対角線）の長さなので、縦長の機種と横幅が広い機種では見え方も握りやすさも変わります。実際の持ちやすさは本体の横幅（mm）と重さで比べるのがおすすめです」
          </div>
        </div>
      </section>

      {/* 1.6. 通常Android「かんたんモード」vs「専用シニアスマホ」 */}
      <section className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-xs space-y-4 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider">
              EASY MODE vs SENIOR PHONE
            </span>
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              Android標準の「かんたんモード」と「専用シニアスマホ」の違い
            </h3>
          </div>
        </div>

        <p className="text-slate-700 leading-relaxed">
          AQUOS・Galaxy・arrows などの通常Androidにも文字を大きくする「かんたんモード（シンプルホーム）」が搭載されていますが、<strong>「ホーム画面の表示切替」</strong>なのか、<strong>「ハードウェア・設定・サポートまでシニア専用設計」</strong>なのかが最大の違いです。
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2">
            <div className="font-extrabold text-sm text-slate-900">
              通常Android ＋ かんたんモード（シンプルホーム）
            </div>
            <ul className="space-y-1.5 text-slate-700 list-disc pl-4 leading-relaxed">
              <li><strong>見た目中心の切替</strong>：ホーム画面のアイコン・文字を大きくする仕組み。設定画面や各アプリの中身は通常のAndroidに近い操作感です。</li>
              <li><strong>誤操作の注意</strong>：タッチ操作のみで、操作に不慣れだと誤って通常モードに戻ったり通知に戸惑うことがあります。</li>
              <li><strong>強み</strong>：機種選択肢が広く、画面サイズ・カメラ・電池持ち・長期OSサポートまで自由に選べます。慣れたら通常画面へ戻せるのも利点。</li>
            </ul>
            <div className="pt-1.5 border-t border-slate-200/80 text-slate-800 font-bold">
              おすすめ層：スマホ操作にある程度慣れている方／文字だけ大きくしつつ性能や長期サポートも重視したい方
            </div>
          </div>

          <div className="bg-emerald-50/50 rounded-xl border border-emerald-200 p-4 space-y-2">
            <div className="font-extrabold text-sm text-emerald-950">
              専用シニアスマホ（らくらく・シンプルスマホ・BASIO）
            </div>
            <ul className="space-y-1.5 text-slate-700 list-disc pl-4 leading-relaxed">
              <li><strong>ハードウェアから専用設計</strong>：光る物理ボタン（電話・ホーム・メール）や側面専用ボタン、誤タッチを防ぐ押し心地、聞き取りやすい通話音質、泡ハンドソープ丸洗い等に対応。</li>
              <li><strong>OS・サポートまで一貫設計</strong>：設定メニュー・詐欺/迷惑電話の自動警告や録音・専用サポート窓口へのワンタップ発信まで迷わず使える構成です。</li>
              <li><strong>注意点</strong>：連絡・LINE・写真向け設計のため重いゲームには不向きで、機種やROM容量の選択肢は限られます。</li>
            </ul>
            <div className="pt-1.5 border-t border-emerald-200/80 text-emerald-950 font-bold">
              おすすめ層：初めてのスマホ・ガラケーからの移行／物理ボタン・詐欺電話対策・電話サポートの安心感を最優先したい方
            </div>
          </div>
        </div>

        <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl p-2.5 text-emerald-950 font-semibold leading-relaxed">
          <strong>接客フレーズ：</strong>「普通のAndroidのかんたんモードは『ホーム画面の文字を大きくする機能』ですが、シニアスマホは『光る物理ボタン・迷惑電話対策・設定画面や電話サポート』まで最初からシニア専用に作られているのが違いです」
        </div>
      </section>

      {/* 2. 接客現場リアルケース・実数値比較スポットライト */}
      <section className="space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">
          窓口でよくある性能質問ケース（実機数値で一目比較）
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {spotlightScenarios.map((sc, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between gap-3 text-xs"
            >
              <div className="space-y-2.5">
                <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                  {sc.badge}
                </span>
                <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                  {sc.title}
                </h4>

                <div className="space-y-1.5">
                  {sc.devices.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200/80 tabular-nums"
                    >
                      <span className="font-bold text-slate-900">
                        <span className="text-[10px] px-1 rounded bg-slate-200 mr-1">{d.os}</span>
                        {d.name}
                      </span>
                      <span className="text-[11px] font-bold text-indigo-800">
                        GB6:{d.geekbenchSingle} / WLE:{d.threeDMarkWLE} ({d.threeDMarkStability}%)
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-slate-600 leading-relaxed">{sc.takeaway}</p>
              </div>

              <button
                onClick={() => onLoadPresetCompare(sc.presetIds)}
                className="w-full py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5" />
                この構成を横並び比較チャートで開く
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 全11メーカー・ブランド特徴マスターガイド */}
      <section className="space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">
          取り扱い全11シリーズ・メーカー別特徴＆接客ガイド
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MAKER_GUIDE_INFO.map((m) => (
            <div
              key={m.maker}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-black text-slate-900">{m.maker}</span>
                    <span className="text-[11px] font-semibold text-slate-500">{m.company}</span>
                  </div>
                  <div className="text-[11px] font-bold text-indigo-700 mt-0.5">{m.os}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 font-extrabold text-[11px]">
                  {m.badge}
                </span>
              </div>

              <p className="text-slate-700 leading-relaxed">{m.summary}</p>

              <div className="space-y-1">
                {m.pros.map((pro, pIdx) => (
                  <div key={pIdx} className="flex items-start gap-1.5 text-emerald-800 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{pro}</span>
                  </div>
                ))}
                {m.cons.map((con, cIdx) => (
                  <div key={cIdx} className="flex items-start gap-1.5 text-amber-800 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>{con}</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80 flex items-start gap-1.5 text-slate-700">
                <UserCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  <strong>こんなお客様におすすめ:</strong> {m.recommendFor}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
