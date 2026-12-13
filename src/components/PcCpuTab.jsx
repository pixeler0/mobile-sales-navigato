import React, { useMemo, useState } from 'react';
import { Cpu, AlertTriangle, BatteryCharging, Sparkles, Gauge } from 'lucide-react';
import { LAPTOP_CPUS, LAPTOP_GPUS } from '../data/laptops.js';

const VENDOR_FILTERS = ['ALL', 'Intel', 'AMD', 'Apple', 'Qualcomm'];
const TIER_FILTERS = [
  { id: 'ALL', label: '全クラス' },
  { id: 'Creator', label: 'クリエイター/最上位' },
  { id: 'High', label: '高性能モバイル/万能' },
  { id: 'Middle', label: 'ミドル定番（王道）' },
  { id: 'Entry', label: 'エントリー/低価格' }
];

const VENDOR_BADGE = {
  Intel: 'bg-sky-100 text-sky-800 border-sky-200',
  AMD: 'bg-rose-100 text-rose-800 border-rose-200',
  Apple: 'bg-slate-200 text-slate-900 border-slate-300',
  Qualcomm: 'bg-violet-100 text-violet-800 border-violet-200'
};

export function PcCpuTab() {
  const [vendor, setVendor] = useState('ALL');
  const [tier, setTier] = useState('ALL');
  const [onlyCopilotPlus, setOnlyCopilotPlus] = useState(false);
  const [sortBy, setSortBy] = useState('gbMulti');

  const filteredCpus = useMemo(() => {
    const list = LAPTOP_CPUS.filter((c) => {
      if (vendor !== 'ALL' && c.vendor !== vendor) return false;
      if (tier !== 'ALL' && c.tier !== tier) return false;
      if (onlyCopilotPlus && c.aiTier !== 'copilot_plus') return false;
      return true;
    });
    return [...list].sort((a, b) => b[sortBy] - a[sortBy]);
  }, [vendor, tier, onlyCopilotPlus, sortBy]);

  const maxMulti = Math.max(...LAPTOP_CPUS.map((c) => c.gbMulti));
  const maxSingle = Math.max(...LAPTOP_CPUS.map((c) => c.gbSingle));

  return (
    <div className="space-y-5">
      {/* 1. CPU型番の読み方・Copilot+ PC(NPU)・接客の罠 解説 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs">
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-600" />
            ノートPC CPU・NPU 4大陣営 横並び比較＆型番の読み方
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Intel・AMD・Apple・Snapdragon X の実力差を<strong>Geekbench 6（OS共通）</strong>・<strong>PassMark目安</strong>・<strong>NPU（TOPS / Copilot+ PC対応）</strong>で横並び比較できます
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 space-y-1.5">
            <div className="font-extrabold text-indigo-900">① 末尾アルファベットで性格が変わる</div>
            <p className="text-slate-700 leading-relaxed">
              同じ「Core Ultra 7 / Ryzen 7」でも、<strong>U / V系は省電力＆長時間バッテリー</strong>（薄型モバイル向け）、<strong>H / HX系は高性能＆高出力</strong>（動画編集・ゲーム向け）と設計が別物です。
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1.5">
            <div className="font-extrabold text-emerald-900">② Copilot+ PC と NPU（40 TOPS以上）の基準</div>
            <p className="text-slate-700 leading-relaxed">
              <strong>NPUはAI推論専用の省電力頭脳</strong>。Copilot+ PCの公式要件は<strong>「NPU 40 TOPS以上・RAM 16GB・SSD 256GB」</strong>です。Core Ultraでも<strong>200H/200U（13 TOPS）や100系（11 TOPS）は対象外</strong>なので要注意！
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5">
            <div className="font-extrabold text-amber-900">③ 安売りPC「N100 / 旧世代 / 7520U」の罠</div>
            <p className="text-slate-700 leading-relaxed">
              <strong>Intel N100/N150</strong>はネット専用目安でマルチタスクに弱く、<strong>Ryzen 5 7520U</strong>は下位4コア旧設計。また「Core i5」でも数世代前の在庫機があるため世代番号とRAM 16GBを必ず確認します。
            </p>
          </div>
          <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-3.5 space-y-1.5">
            <div className="font-extrabold text-violet-900">④ Arm版Windows（Snapdragon X）＆ Apple AI</div>
            <p className="text-slate-700 leading-relaxed">
              Snapdragon Xは<strong>NPU 45 TOPS＆電池持ち最強クラス</strong>ですが、古いプリンタ・業務ソフト・一部PCゲームの互換性確認が必須。Mac（M4/M5）は独自AI<strong>Apple Intelligence</strong>対応です。
            </p>
          </div>
        </div>
      </section>

      {/* 2. フィルタ＆横並び比較リスト */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {VENDOR_FILTERS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVendor(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  vendor === v
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {v === 'ALL' ? `全メーカー (${LAPTOP_CPUS.length})` : v}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyCopilotPlus((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer inline-flex items-center gap-1 border ${
                onlyCopilotPlus
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-indigo-50/70 border-indigo-200 text-indigo-800 hover:bg-indigo-100'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              Copilot+ PC対応のみ (40+ TOPS)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700"
            >
              {TIER_FILTERS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700"
            >
              <option value="gbMulti">マルチ性能順（重い作業・同時作業）</option>
              <option value="gbSingle">シングル性能順（普段のキビキビ感）</option>
              <option value="npuTops">NPU性能順（AI / TOPS）</option>
              <option value="igpuScore">内蔵GPU性能順（映像・軽ゲーム）</option>
              <option value="batteryScore">省電力・電池持ち順</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredCpus.map((c) => {
            const multiPct = Math.round((c.gbMulti / maxMulti) * 100);
            const singlePct = Math.round((c.gbSingle / maxSingle) * 100);
            const aiBadgeStyle =
              c.aiTier === 'copilot_plus'
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                : c.aiTier === 'apple_intelligence'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : c.aiTier === 'npu_sub40'
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-slate-50 border-slate-200 text-slate-500';
            return (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 p-3.5 hover:border-indigo-200 transition space-y-2.5 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold ${
                          VENDOR_BADGE[c.vendor] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {c.vendor}
                      </span>
                      <span className="font-black text-sm text-slate-900">{c.name}</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                        {c.suffixNote}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold inline-flex items-center gap-0.5 ${aiBadgeStyle}`}
                      >
                        {(c.aiTier === 'copilot_plus' || c.aiTier === 'apple_intelligence') && (
                          <Sparkles className="w-3 h-3" />
                        )}
                        {c.aiBadge}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{c.summary}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                    <div>
                      <div className="text-slate-400 text-[10px]">PassMark目安</div>
                      <div className="font-black text-slate-900">{c.passmark.toLocaleString()}</div>
                    </div>
                    <div className="h-6 w-px bg-slate-200" />
                    <div>
                      <div className="text-slate-400 text-[10px]">内蔵GPU</div>
                      <div className="font-black text-indigo-700">{c.igpuScore} / 100</div>
                    </div>
                    <div className="h-6 w-px bg-slate-200" />
                    <div>
                      <div className="text-slate-400 text-[10px] flex items-center gap-0.5">
                        <BatteryCharging className="w-3 h-3 text-emerald-600" />
                        省電力
                      </div>
                      <div className="font-black text-emerald-700">★{c.batteryScore.toFixed(1)}</div>
                    </div>
                  </div>
                </div>

                {/* 2本バー：Single / Multi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold text-slate-600">Geekbench 6 シングル（日常の快適さ）</span>
                      <span className="font-black text-slate-900">{c.gbSingle.toLocaleString()}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-500"
                        style={{ width: `${singlePct}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold text-slate-600">Geekbench 6 マルチ（同時作業・書き出し）</span>
                      <span className="font-black text-slate-900">{c.gbMulti.toLocaleString()}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${multiPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {c.caution && (
                  <div className="flex items-start gap-1.5 text-[11px] text-amber-900 bg-amber-50/70 border border-amber-200/80 rounded-lg px-2.5 py-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                    <span>{c.caution}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. 内蔵GPU vs 専用GPU（RTX）目安 */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
        <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
          <Gauge className="w-4 h-4 text-indigo-600" />
          内蔵GPU vs 専用GPU（GeForce RTX）の選び分け基準
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {LAPTOP_GPUS.map((g) => (
            <div key={g.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1">
              <div className="font-extrabold text-slate-900">{g.label}</div>
              <p className="text-slate-600 leading-relaxed">{g.note}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
