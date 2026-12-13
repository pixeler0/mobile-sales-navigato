import React, { useMemo } from 'react';
import {
  Scale,
  Plus,
  X,
  RotateCcw,
  AlertTriangle,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import {
  LAPTOP_CPUS,
  LAPTOP_GPUS,
  LAPTOP_MAKERS,
  LAPTOP_POP_PRESETS
} from '../data/laptops.js';
import { compareLaptopPops } from '../utils/laptopEngine.js';

const COLORS = [
  { stroke: '#4f46e5', fill: 'rgba(79, 70, 229, 0.16)', badge: 'bg-indigo-600 text-white', dot: 'bg-indigo-600' },
  { stroke: '#059669', fill: 'rgba(5, 150, 105, 0.16)', badge: 'bg-emerald-600 text-white', dot: 'bg-emerald-600' },
  { stroke: '#ea580c', fill: 'rgba(234, 88, 12, 0.16)', badge: 'bg-orange-600 text-white', dot: 'bg-orange-600' }
];

const AXES = [
  { key: 'cpu', label: 'CPU性能' },
  { key: 'ram', label: 'RAM余裕' },
  { key: 'gpu', label: 'GPU映像' },
  { key: 'portability', label: '携帯・電池' },
  { key: 'storage', label: 'SSD容量' },
  { key: 'cost', label: '価格コスパ' }
];

function createBlankPopSlot(index) {
  return {
    id: `slot_${Date.now()}_${index}`,
    label: `売場候補 ${String.fromCharCode(65 + index)}`,
    maker: 'Lenovo（レノボ）',
    cpuId: 'intel_ultra5_h',
    ram: 16,
    ssd: 512,
    gpuId: 'integrated',
    screenSize: 14.0,
    weight: 1.3,
    office: 'none',
    price: 129800
  };
}

function PcRadarChart({ items }) {
  const cx = 135;
  const cy = 125;
  const rMax = 82;

  const pointAt = (axisIdx, value) => {
    const angle = (Math.PI * 2 * axisIdx) / AXES.length - Math.PI / 2;
    const r = (Math.max(0, Math.min(5, value)) / 5) * rMax;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  return (
    <svg viewBox="0 0 270 250" className="w-full max-w-[270px] mx-auto">
      {[1, 2, 3, 4, 5].map((level) => {
        const pts = AXES.map((_, i) => pointAt(i, level).join(',')).join(' ');
        return (
          <polygon
            key={level}
            points={pts}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={level === 5 ? 1.3 : 0.8}
          />
        );
      })}
      {AXES.map((axis, i) => {
        const [x2, y2] = pointAt(i, 5);
        const [lx, ly] = pointAt(i, 6.05);
        return (
          <g key={axis.key}>
            <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#e2e8f0" strokeWidth="0.9" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#334155"
            >
              {axis.label}
            </text>
          </g>
        );
      })}
      {items.map((item, idx) => {
        const palette = COLORS[idx % COLORS.length];
        const pts = AXES.map((a, i) => pointAt(i, item.scores[a.key]).join(',')).join(' ');
        return (
          <polygon
            key={item.id || idx}
            points={pts}
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2.2"
          />
        );
      })}
    </svg>
  );
}

export function PcCompareTab({ popItems, setPopItems, showToast }) {
  const comparison = useMemo(() => compareLaptopPops(popItems), [popItems]);

  const loadPreset = (preset) => {
    setPopItems(
      preset.items.map((item, idx) => ({
        ...item,
        id: `${preset.id}_${idx}`
      }))
    );
    showToast(`比較プリセット「${preset.label}」を読み込みました`);
  };

  const addSlot = () => {
    if (popItems.length >= 3) {
      showToast('店頭POP比較は最大3台まで並べて比較できます');
      return;
    }
    setPopItems((prev) => [...prev, createBlankPopSlot(prev.length)]);
  };

  const removeSlot = (index) => {
    setPopItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateSlot = (index, field, value) => {
    setPopItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const bestClass = 'bg-amber-50/90';

  return (
    <div className="space-y-5">
      {/* 1. コントロールバー＆プリセット */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Scale className="w-4 h-4 text-indigo-600" />
              店頭POP 即席スペック比較（最大3台・型番フリー）
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              売場のプライスカードのスペックをプルダウンで選ぶだけで、<strong>6軸レーダーチャート・コスパ判定・落とし穴アラート</strong>を自動生成します
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {popItems.length < 3 && (
              <button
                type="button"
                onClick={addSlot}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                比較台を追加 ({popItems.length}/3)
              </button>
            )}
            {popItems.length > 0 && (
              <button
                type="button"
                onClick={() => setPopItems([])}
                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                すべてクリア
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-extrabold text-slate-500 flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            比較プリセット：
          </span>
          {LAPTOP_POP_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => loadPreset(preset)}
              className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-800 font-bold text-[11px] transition cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* 2. 空状態 or POP入力フォーム＋比較ビュー */}
      {popItems.length === 0 ? (
        <section className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Scale className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-slate-900">
            比較したいノートPCを追加、またはプリセットを選択してください
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            売場にある2〜3台のプライスカードを見ながらスペックを入力すると、どちらがお得か・落とし穴がないかを即座に確認できます。
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setPopItems([createBlankPopSlot(0), createBlankPopSlot(1)])}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold cursor-pointer hover:bg-slate-800"
            >
              ＋ 2台をゼロから入力して比較
            </button>
            <button
              type="button"
              onClick={() => loadPreset(LAPTOP_POP_PRESETS[0])}
              className="px-4 py-2 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-800 text-xs font-extrabold cursor-pointer hover:bg-indigo-100"
            >
              大学生王道3社で試す
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          {/* POP入力カード群 */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
            {popItems.map((item, idx) => {
              const palette = COLORS[idx % COLORS.length];
              return (
                <div
                  key={item.id || idx}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black shrink-0 ${palette.badge}`}>
                        候補 {String.fromCharCode(65 + idx)}
                      </span>
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) => updateSlot(idx, 'label', e.target.value)}
                        className="w-full px-2 py-1 rounded-lg border border-slate-200 font-extrabold text-slate-900 text-xs"
                        placeholder="モデル名 / メモ"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSlot(idx)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="比較から消す"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">メーカー</label>
                      <select
                        value={item.maker}
                        onChange={(e) => updateSlot(idx, 'maker', e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-800"
                      >
                        {LAPTOP_MAKERS.map((m) => (
                          <option key={m.id} value={m.maker}>
                            {m.maker}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">CPU</label>
                      <select
                        value={item.cpuId}
                        onChange={(e) => updateSlot(idx, 'cpuId', e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-800"
                      >
                        {LAPTOP_CPUS.map((c) => (
                          <option key={c.id} value={c.id}>
                            [{c.vendor}] {c.shortName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">メモリ (RAM)</label>
                      <select
                        value={item.ram}
                        onChange={(e) => updateSlot(idx, 'ram', Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-800"
                      >
                        {[8, 16, 24, 32, 64].map((r) => (
                          <option key={r} value={r}>
                            {r}GB
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">SSD容量</label>
                      <select
                        value={item.ssd}
                        onChange={(e) => updateSlot(idx, 'ssd', Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-800"
                      >
                        <option value={256}>256GB</option>
                        <option value={512}>512GB</option>
                        <option value={1024}>1TB</option>
                        <option value={2048}>2TB</option>
                      </select>
                    </div>

                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">グラフィック (GPU)</label>
                      <select
                        value={item.gpuId}
                        onChange={(e) => updateSlot(idx, 'gpuId', e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-800"
                      >
                        {LAPTOP_GPUS.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">画面 (inch)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="11"
                        max="18"
                        value={item.screenSize}
                        onChange={(e) => updateSlot(idx, 'screenSize', Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 font-bold text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">重量 (kg)</label>
                      <input
                        type="number"
                        step="0.05"
                        min="0.5"
                        max="4.0"
                        value={item.weight}
                        onChange={(e) => updateSlot(idx, 'weight', Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 font-bold text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">Office付属</label>
                      <select
                        value={item.office}
                        onChange={(e) => updateSlot(idx, 'office', e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-800"
                      >
                        <option value="none">なし</option>
                        <option value="included">付属 (買い切り)</option>
                        <option value="m365">Microsoft 365</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-0.5">店頭価格 (税込円)</label>
                      <input
                        type="number"
                        step="1000"
                        min="20000"
                        value={item.price}
                        onChange={(e) => updateSlot(idx, 'price', Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 font-bold text-slate-800"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          {/* 3. レーダーチャート ＋ 総合判定サマリー */}
          <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-black text-slate-900">6軸バランス レーダーチャート</h3>
              <PcRadarChart items={comparison.items} />
              <div className="flex flex-wrap justify-center gap-2.5 text-[11px] font-bold">
                {comparison.items.map((item, idx) => (
                  <div key={item.id || idx} className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${COLORS[idx % COLORS.length].dot}`} />
                    <span className="text-slate-700">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
              <h3 className="text-sm font-black text-slate-900">自動診断＆落とし穴チェック</h3>
              <div className="space-y-3">
                {comparison.items.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="rounded-xl border border-slate-200 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${COLORS[idx % COLORS.length].badge}`}>
                          候補 {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="font-black text-slate-900">{item.label}</span>
                        <span className="text-slate-500 font-bold">¥{item.price.toLocaleString()}</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-black text-[11px]">
                        総合 {item.totalScore}点
                      </span>
                    </div>

                    <div className="flex items-start gap-1.5 text-emerald-800 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{item.fitSummary}</span>
                    </div>

                    {item.alerts.length > 0 && (
                      <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 space-y-1 text-[11px] text-amber-950">
                        {item.alerts.map((a) => (
                          <div key={a} className="flex items-start gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                            <span>{a}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. 横並びスペック比較表 */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-3 font-extrabold text-slate-600 w-44 border-r border-slate-200">
                    比較項目（黄色＝最優秀）
                  </th>
                  {comparison.items.map((item, idx) => (
                    <th key={item.id || idx} className="p-3 border-r border-slate-100 last:border-r-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-black text-slate-900">{item.label}</span>
                        <button
                          type="button"
                          onClick={() => removeSlot(idx)}
                          className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer shrink-0"
                        >
                          × 消す
                        </button>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{item.maker}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 font-bold text-slate-700 border-r border-slate-200 bg-white">
                    店頭価格（税込）
                  </td>
                  {comparison.items.map((item, idx) => (
                    <td
                      key={item.id || idx}
                      className={`p-3 border-r border-slate-100 font-black text-slate-900 ${
                        item.price === comparison.bestMetrics.minPrice ? bestClass : ''
                      }`}
                    >
                      ¥{item.price.toLocaleString()}
                      <span className="ml-1.5 text-[10px] font-bold text-slate-500">
                        ({item.office === 'included' ? 'Office付属' : item.office === 'm365' ? 'M365付' : 'Officeなし'})
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-700 border-r border-slate-200 bg-white">
                    CPU / Geekbench 6
                  </td>
                  {comparison.items.map((item, idx) => (
                    <td
                      key={item.id || idx}
                      className={`p-3 border-r border-slate-100 ${
                        item.cpu.gbMulti === comparison.bestMetrics.maxCpuMulti ? bestClass : ''
                      }`}
                    >
                      <div className="font-extrabold text-slate-900">{item.cpu.shortName}</div>
                      <div className="text-[11px] text-slate-500">
                        Single {item.cpu.gbSingle.toLocaleString()} / Multi {item.cpu.gbMulti.toLocaleString()}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-700 border-r border-slate-200 bg-white">
                    メモリ (RAM) / SSD
                  </td>
                  {comparison.items.map((item, idx) => (
                    <td
                      key={item.id || idx}
                      className={`p-3 border-r border-slate-100 ${
                        item.ram === comparison.bestMetrics.maxRam ? bestClass : ''
                      }`}
                    >
                      <div className="font-extrabold text-slate-900">
                        RAM {item.ram}GB / SSD {item.ssd >= 1024 ? `${item.ssd / 1024}TB` : `${item.ssd}GB`}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-700 border-r border-slate-200 bg-white">
                    グラフィック (GPU)
                  </td>
                  {comparison.items.map((item, idx) => (
                    <td key={item.id || idx} className="p-3 border-r border-slate-100 font-bold text-slate-800">
                      {item.gpu.short}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-700 border-r border-slate-200 bg-white">
                    <div>AI / NPU (Copilot+ PC)</div>
                    <div className="text-[10px] font-normal text-slate-400">
                      ※40 TOPS以上＋16GB＋256GB
                    </div>
                  </td>
                  {comparison.items.map((item, idx) => {
                    const st = item.aiStatus;
                    const badgeClass =
                      st.code === 'copilot_plus'
                        ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                        : st.code === 'apple_intelligence'
                          ? 'bg-slate-900 text-white border-slate-900'
                          : st.code === 'sub40' || st.code === 'ram_short'
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200';
                    const isBestNpu =
                      comparison.bestMetrics.maxNpuTops > 0 && st.npuTops === comparison.bestMetrics.maxNpuTops;
                    return (
                      <td
                        key={item.id || idx}
                        className={`p-3 border-r border-slate-100 ${isBestNpu ? bestClass : ''}`}
                      >
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${badgeClass}`}
                        >
                          {st.short}
                        </span>
                        <div className="text-[10px] text-slate-500 mt-0.5">{st.label}</div>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-700 border-r border-slate-200 bg-white">
                    <div>画面サイズ / 重量</div>
                    <div className="text-[10px] font-normal text-slate-400">
                      ※inch＝対角線長（縦横比注意）
                    </div>
                  </td>
                  {comparison.items.map((item, idx) => (
                    <td
                      key={item.id || idx}
                      className={`p-3 border-r border-slate-100 font-bold text-slate-800 ${
                        item.weight === comparison.bestMetrics.minWeight ? bestClass : ''
                      }`}
                    >
                      {item.screenSize.toFixed(1)}型 / 約{item.weight.toFixed(2)}kg
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </section>
        </div>
      )}
    </div>
  );
}
