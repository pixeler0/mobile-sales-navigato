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
  Download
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
        'Pixel 11はAI特化のため総合199万でも3DMark WLEは約3,310点（S26の約半分）。一方、arrows Alpha 2は8万円台ながらWLE 3,079点・安定85%でPixelに迫る実力。逆にarrows We3は総合75万でもWLE 360点のため2D・SNS向けとご案内するのが的確です。',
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
            <span>実画面 使い方ガイド（A4・全6ページ PDF）</span>
          </div>
          <h2 className="text-base sm:text-lg font-black tracking-tight">
            Mobile Navigator（モバナビ）操作マニュアル＆学習ポイント
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            新人スタッフの学習・ロープレ向けに、通信プラン診断・キャリア一括絞り込み・端末診断・横並び比較（ROMよりRAMが重要な理由）・提案メモの使い方を実画面付きで解説しています。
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
            download="MobileNavigator_使い方ガイド.pdf"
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
