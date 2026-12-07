import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Scale,
  X,
  Plus,
  Flame,
  Cpu,
  Gauge,
  Award,
  Sparkles,
  Check
} from 'lucide-react';
import { CARRIER_INFO, TIER_INFO } from '../data/carriers.js';
import { getBenchmarkGrade } from '../utils/deviceEngine.js';
import { DeviceVisual } from './DeviceVisual.jsx';

const COMPARE_COLORS = [
  { stroke: '#4f46e5', fill: 'rgba(79, 70, 229, 0.14)', hex: '#4f46e5' },
  { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.14)', hex: '#f59e0b' },
  { stroke: '#10b981', fill: 'rgba(16, 185, 129, 0.14)', hex: '#10b981' },
  { stroke: '#ec4899', fill: 'rgba(236, 72, 153, 0.14)', hex: '#ec4899' },
  { stroke: '#0ea5e9', fill: 'rgba(14, 165, 233, 0.14)', hex: '#0ea5e9' },
  { stroke: '#8b5cf6', fill: 'rgba(139, 92, 246, 0.14)', hex: '#8b5cf6' },
  { stroke: '#ef4444', fill: 'rgba(239, 68, 68, 0.14)', hex: '#ef4444' },
  { stroke: '#14b8a6', fill: 'rgba(20, 184, 166, 0.14)', hex: '#14b8a6' },
  { stroke: '#f97316', fill: 'rgba(249, 115, 22, 0.14)', hex: '#f97316' },
  { stroke: '#64748b', fill: 'rgba(100, 116, 139, 0.14)', hex: '#64748b' }
];

const COMPARE_PRESETS = [
  {
    id: 'ios_vs_android',
    label: 'iOS vs Android 王道比較',
    ids: ['iphone_17', 'galaxy_s26', 'pixel_11', 'xperia_1_viii']
  },
  {
    id: 'mid_high_cospa',
    label: '17e / 16 / Alpha 2 / A57 コスパ',
    ids: ['iphone_17e', 'iphone_16', 'arrows_alpha2', 'galaxy_a57', 'pixel_10a']
  },
  {
    id: 'flagship',
    label: '最高峰 Pro / Ultra 対決',
    ids: ['iphone_18_promax', 'galaxy_s26_ultra', 'find_x9', 'xperia_1_viii', 'aquos_r11']
  },
  {
    id: 'foldable',
    label: '折りたたみスマホ対決',
    ids: ['iphone_duo', 'galaxy_fold8_ultra', 'galaxy_flip8', 'motorola_razr60_ultra', 'nubia_fold']
  },
  {
    id: 'light_battery',
    label: '電池持ち・ミドル対決',
    ids: ['aquos_sense11', 'oppo_reno15a', 'xperia_10_viii', 'galaxy_a57']
  }
];

export function CompareTab({
  allDevices,
  compareList,
  setCompareList,
  customImages,
  selectedDeviceId,
  onSelectForCounter,
  onOpenRubric,
  showToast
}) {
  const [highlightBest, setHighlightBest] = useState(true);
  const [selectedAddId, setSelectedAddId] = useState(allDevices[0]?.id || 'iphone_17');
  const [benchMetricTab, setBenchMetricTab] = useState('wle'); // 'wle' | 'gbSingle' | 'gbMulti' | 'antutu'
  const radarCanvasRef = useRef(null);

  const compareItems = useMemo(
    () => compareList.map((id) => allDevices.find((d) => d.id === id)).filter(Boolean),
    [compareList, allDevices]
  );

  const bestMetrics = useMemo(() => {
    if (compareItems.length === 0) return {};
    return {
      minPrice: Math.min(...compareItems.map((d) => d.price)),
      maxRam: Math.max(...compareItems.map((d) => d.ram)),
      maxRom: Math.max(...compareItems.map((d) => Math.max(...d.rom))),
      maxGbSingle: Math.max(...compareItems.map((d) => d.geekbenchSingle || 0)),
      maxGbMulti: Math.max(...compareItems.map((d) => d.geekbenchMulti || 0)),
      maxWle: Math.max(...compareItems.map((d) => d.threeDMarkWLE || 0)),
      maxSustained: Math.max(...compareItems.map((d) => d.threeDMarkSustained || 0)),
      maxAntutu: Math.max(...compareItems.map((d) => d.antutuScore || 0)),
      maxGpu: Math.max(...compareItems.map((d) => d.antutuGpuScore || 0)),
      maxRefresh: Math.max(...compareItems.map((d) => d.refreshRate || 60)),
      maxBrightness: Math.max(...compareItems.map((d) => d.brightness || 1000)),
      maxBat: Math.max(...compareItems.map((d) => d.scores.battery)),
      maxSupportYear: Math.max(...compareItems.map((d) => d.osSupportEndYear || 0)),
      minWeight: Math.min(...compareItems.map((d) => d.weight))
    };
  }, [compareItems]);

  const bestClass =
    'bg-amber-50/90 font-extrabold text-slate-900 ring-1 ring-inset ring-amber-300';

  // 6軸レーダーチャート描画
  useEffect(() => {
    const canvas = radarCanvasRef.current;
    if (!canvas || compareItems.length === 0) return;

    const draw = () => {
      const parentRect = canvas.parentElement?.getBoundingClientRect();
      const size = Math.min(parentRect?.width || 300, 310);
      const dpr = window.devicePixelRatio || 1;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = size / 2;
      const cy = size / 2;
      const radius = size * 0.33;
      const labels = ['CPU性能', 'ゲーム実力', 'メインカメラ', '望遠カメラ', '電池持ち', '価格コスパ'];
      const keys = ['cpu', 'game', 'camera', 'telephoto', 'battery', 'cost'];
      const axisCount = keys.length;

      ctx.clearRect(0, 0, size, size);

      for (let step = 1; step <= 5; step++) {
        const r = (radius / 5) * step;
        ctx.beginPath();
        for (let i = 0; i < axisCount; i++) {
          const angle = (Math.PI * 2 * i) / axisCount - Math.PI / 2;
          const x = cx + r * Math.cos(angle);
          const y = cy + r * Math.sin(angle);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = step === 5 ? '#94a3b8' : '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.font = 'bold 10.5px "Noto Sans JP", sans-serif';
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < axisCount; i++) {
        const angle = (Math.PI * 2 * i) / axisCount - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
        ctx.strokeStyle = '#cbd5e1';
        ctx.stroke();

        const lx = cx + (radius + 25) * Math.cos(angle);
        const ly = cy + (radius + 20) * Math.sin(angle);
        ctx.fillText(labels[i], lx, ly);
      }

      compareItems.forEach((d, idx) => {
        const c = COMPARE_COLORS[idx % COMPARE_COLORS.length];
        ctx.beginPath();
        keys.forEach((k, i) => {
          const val = d.scores?.[k] || 3;
          const r = (radius / 5) * val;
          const angle = (Math.PI * 2 * i) / axisCount - Math.PI / 2;
          const x = cx + r * Math.cos(angle);
          const y = cy + r * Math.sin(angle);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fillStyle = c.fill;
        ctx.fill();
        ctx.strokeStyle = c.stroke;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      });
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [compareItems]);

  const handleAddCompare = () => {
    if (!selectedAddId) return;
    if (compareList.includes(selectedAddId)) {
      showToast('その機種はすでに比較表に入っています');
      return;
    }
    setCompareList((prev) => {
      const next = [...prev];
      if (next.length >= 10) {
        next.shift();
        showToast('同時比較は最大10機種です（先頭を入れ替えました）');
      }
      return [...next, selectedAddId];
    });
  };

  const handleRemoveCompare = (id) => {
    setCompareList((prev) => prev.filter((item) => item !== id));
  };

  const maxBenchScale = useMemo(() => {
    if (benchMetricTab === 'wle') return Math.max(8000, ...compareItems.map((d) => d.threeDMarkWLE || 0));
    if (benchMetricTab === 'gbSingle') return Math.max(4800, ...compareItems.map((d) => d.geekbenchSingle || 0));
    if (benchMetricTab === 'gbMulti') return Math.max(13000, ...compareItems.map((d) => d.geekbenchMulti || 0));
    return Math.max(3800000, ...compareItems.map((d) => d.antutuScore || 0));
  }, [benchMetricTab, compareItems]);

  return (
    <div className="space-y-5">
      {/* 上部 プリセット＆機種追加コントロール */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-extrabold text-slate-800 mr-1 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              比較プリセット:
            </span>
            {COMPARE_PRESETS.map((pr) => (
              <button
                key={pr.id}
                onClick={() => {
                  const valid = pr.ids.filter((id) => allDevices.some((d) => d.id === id));
                  setCompareList(valid);
                  showToast(`比較セット「${pr.label}」を読み込みました`);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 font-bold text-slate-700 cursor-pointer"
              >
                {pr.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedAddId}
              onChange={(e) => setSelectedAddId(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white font-semibold max-w-[220px]"
            >
              {allDevices.map((d) => (
                <option key={d.id} value={d.id}>
                  [{d.os}] {d.name} ({Math.round(d.price / 10000)}万)
                </option>
              ))}
            </select>
            <button
              onClick={handleAddCompare}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              追加
            </button>
            <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer ml-1">
              <input
                type="checkbox"
                checked={highlightBest}
                onChange={(e) => setHighlightBest(e.target.checked)}
                className="rounded text-amber-500 cursor-pointer"
              />
              <span>最優秀値ハイライト</span>
            </label>
            <button
              onClick={onOpenRubric}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-indigo-600" />
              比較基準
            </button>
          </div>
        </div>

        {compareItems.length > 0 && (
          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 mr-1">
                比較中 ({compareItems.length}/10):
              </span>
              {compareItems.map((d, idx) => {
                const color = COMPARE_COLORS[idx % COMPARE_COLORS.length].hex;
                return (
                  <span
                    key={d.id}
                    className="inline-flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-800"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span>{d.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCompare(d.id)}
                      className="p-0.5 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title={`${d.name}を比較から消す`}
                      aria-label={`${d.name}を比較から消す`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setCompareList([]);
                showToast('比較中の端末をすべてクリアしました');
              }}
              className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-[11px] font-bold text-rose-700 flex items-center gap-1 cursor-pointer shrink-0"
            >
              <X className="w-3 h-3" />
              すべてクリア
            </button>
          </div>
        )}
      </section>

      {compareItems.length === 0 ? (
        <section className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <Scale className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="text-sm font-extrabold text-slate-800">
            比較する機種がまだ選択されていません
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            上のプルダウンから比較したい機種を追加するか、比較プリセット（または端末診断・全機種一覧の「＋比較」）から最大10機種まで並べて比較できます。
          </p>
        </section>
      ) : (
        <>
      {/* レーダーチャート & OS横断ベンチマークバー比較 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-indigo-600" />
              6軸バランス レーダーチャート ({compareItems.length}/10機種)
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              CPU / ゲーム / メインカメラ / 望遠 / 電池持ち / コスパ の総合波形
            </p>
          </div>

          <div className="flex justify-center items-center my-2">
            <canvas ref={radarCanvasRef} className="max-w-full" />
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
            {compareItems.map((d, idx) => {
              const color = COMPARE_COLORS[idx % COMPARE_COLORS.length].hex;
              return (
                <span
                  key={d.id}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-800"
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <span>{d.name}</span>
                  <button
                    onClick={() => handleRemoveCompare(d.id)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label={`${d.name}を比較から削除`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                iOS・Android 横断ベンチマークバー比較
              </h2>
              <p className="text-[11px] text-slate-500">
                3DMarkは「ピーク性能」と「20分連続負荷の持続スコア」を二重バーで可視化
              </p>
            </div>
            <div className="flex flex-wrap gap-1 text-[11px] font-bold bg-slate-100 p-1 rounded-xl">
              {[
                { id: 'wle', label: '3DMark WLE (GPU)', icon: Flame },
                { id: 'gbSingle', label: 'GB6 単体 (快適性)', icon: Cpu },
                { id: 'gbMulti', label: 'GB6 マルチ', icon: Cpu },
                { id: 'antutu', label: 'AnTuTu (参考)', icon: Gauge }
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setBenchMetricTab(t.id)}
                    className={`px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition ${
                      benchMetricTab === t.id
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {benchMetricTab === 'antutu' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-[11px] font-bold text-amber-900">
              接客注意: AnTuTuはiOS（Metal）とAndroid（Vulkan）で計測仕様が異なるため、OSを跨ぐ比較では「3DMark WLE」と「Geekbench 6」をお使いください。
            </div>
          )}

          <div className="space-y-3">
            {compareItems.map((d) => {
              const grade = getBenchmarkGrade(d);
              const val =
                benchMetricTab === 'wle'
                  ? d.threeDMarkWLE
                  : benchMetricTab === 'gbSingle'
                  ? d.geekbenchSingle
                  : benchMetricTab === 'gbMulti'
                  ? d.geekbenchMulti
                  : d.antutuScore;
              const sustained = d.threeDMarkSustained || 0;
              const peakPct = Math.min(100, Math.round((val / maxBenchScale) * 100));
              const susPct = Math.min(100, Math.round((sustained / maxBenchScale) * 100));

              return (
                <div key={d.id} className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${
                          d.os === 'iOS' ? 'bg-slate-800 text-white' : 'bg-emerald-700 text-white'
                        }`}
                      >
                        {d.os}
                      </span>
                      <span>{d.name}</span>
                      {benchMetricTab === 'wle' && (
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${grade.badgeClass}`}>
                          {grade.grade}
                        </span>
                      )}
                    </div>
                    <div className="font-black text-slate-900 tabular-nums text-xs">
                      {benchMetricTab === 'wle' ? (
                        <>
                          Peak {val.toLocaleString()} / 持続 {sustained.toLocaleString()}
                          <span
                            className={`ml-1.5 text-[11px] font-extrabold ${
                              d.threeDMarkStability >= 75
                                ? 'text-emerald-700'
                                : d.threeDMarkStability < 63
                                ? 'text-rose-600'
                                : 'text-amber-700'
                            }`}
                          >
                            (安定{d.threeDMarkStability}%)
                          </span>
                        </>
                      ) : benchMetricTab === 'antutu' ? (
                        <>
                          約{Math.round(val / 10000)}万点 (GPU {Math.round((d.antutuGpuScore || 0) / 10000)}万)
                        </>
                      ) : (
                        <>{val.toLocaleString()}点</>
                      )}
                    </div>
                  </div>

                  <div className="relative h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
                    <div
                      className={`h-full rounded-full transition-all ${
                        benchMetricTab === 'wle'
                          ? 'bg-amber-300/85'
                          : benchMetricTab === 'antutu'
                          ? 'bg-slate-500'
                          : 'bg-indigo-600'
                      }`}
                      style={{ width: `${peakPct}%` }}
                    />
                    {benchMetricTab === 'wle' && (
                      <div
                        className="absolute inset-y-0 left-0 bg-indigo-600 rounded-full"
                        style={{ width: `${susPct}%` }}
                        title={`持続スコア: ${sustained.toLocaleString()}`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {benchMetricTab === 'wle' && (
            <div className="flex items-center gap-4 text-[11px] text-slate-600 pt-1">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-2.5 rounded bg-indigo-600 inline-block" />
                連続負荷時の持続実力 (Sustained)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-2.5 rounded bg-amber-300 inline-block" />
                瞬間最大値 (Peak)
              </span>
            </div>
          )}
        </section>
      </div>

      {/* 横並び詳細比較テーブル */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            詳細スペック＆価格帯クラス目安 横並び比較表
          </h3>
          <span className="text-xs text-slate-500">横スクロールで最大10機種を比較</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 z-10 bg-slate-50 p-3 font-extrabold text-slate-700 min-w-[140px] border-r border-slate-200">
                  比較項目
                </th>
                {compareItems.map((d) => {
                  const tierMeta = TIER_INFO[d.tier] || TIER_INFO.Middle;
                  const isQuoteTarget = selectedDeviceId === d.id;
                  return (
                    <th key={d.id} className="p-3 min-w-[185px] align-top border-r border-slate-100">
                      <div className="flex flex-col items-center text-center gap-1.5">
                        <div className="relative">
                          <DeviceVisual
                            device={d}
                            customImage={customImages[d.id]}
                            sizeClass="w-16 h-20"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${
                              d.os === 'iOS' ? 'bg-slate-800 text-white' : 'bg-emerald-700 text-white'
                            }`}
                          >
                            {d.os}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${tierMeta.badgeClass}`}>
                            {tierMeta.label}
                          </span>
                        </div>
                        <div className="font-black text-sm text-slate-900">{d.name}</div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectForCounter(d.id);
                              showToast(`「${d.name}」を提案メモにセットしました`);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                              isQuoteTarget
                                ? 'bg-indigo-600 text-white'
                                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                            }`}
                          >
                            {isQuoteTarget ? (
                              <span className="flex items-center gap-0.5"><Check className="w-3 h-3" />提案中</span>
                            ) : (
                              '提案にセット'
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveCompare(d.id)}
                            className="px-2 py-1 rounded-lg border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
                            title={`${d.name}を比較から消す`}
                          >
                            <X className="w-3 h-3" />
                            比較から消す
                          </button>
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  SIMフリー参考価格 / 機種レンジ
                </td>
                {compareItems.map((d) => {
                  const tierMeta = TIER_INFO[d.tier] || TIER_INFO.Middle;
                  return (
                    <td
                      key={d.id}
                      className={`p-3 border-r border-slate-100 ${
                        highlightBest && d.price === bestMetrics.minPrice ? bestClass : ''
                      }`}
                    >
                      <div className="font-extrabold text-slate-900">
                        {d.price.toLocaleString()}円〜
                      </div>
                      <div className="text-[11px] text-indigo-700 font-bold">
                        {tierMeta.label} ({tierMeta.priceRange})
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  Geekbench 6 (OS共通CPU)
                </td>
                {compareItems.map((d) => (
                  <td
                    key={d.id}
                    className={`p-3 border-r border-slate-100 ${
                      highlightBest && d.geekbenchSingle === bestMetrics.maxGbSingle ? bestClass : ''
                    }`}
                  >
                    <div className="font-extrabold text-slate-900">
                      Single: {d.geekbenchSingle.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Multi: {d.geekbenchMulti.toLocaleString()}
                      {d.benchmarkEstimated && ' (推定)'}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  3DMark WLE (OS共通GPU)
                </td>
                {compareItems.map((d) => {
                  const grade = getBenchmarkGrade(d);
                  return (
                    <td
                      key={d.id}
                      className={`p-3 border-r border-slate-100 ${
                        highlightBest && d.threeDMarkWLE === bestMetrics.maxWle ? bestClass : ''
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
                        <span>Peak {d.threeDMarkWLE.toLocaleString()}</span>
                        <span className={`px-1 rounded text-[10px] ${grade.badgeClass}`}>{grade.grade}</span>
                      </div>
                      <div className="text-[11px] text-slate-600">
                        持続 {d.threeDMarkSustained.toLocaleString()} (安定{d.threeDMarkStability}%)
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  AnTuTu (参考 / GPU単体)
                </td>
                {compareItems.map((d) => (
                  <td
                    key={d.id}
                    className={`p-3 border-r border-slate-100 ${
                      highlightBest && d.antutuGpuScore === bestMetrics.maxGpu ? bestClass : ''
                    }`}
                  >
                    <div className="font-bold text-slate-800">
                      総合 約{Math.round(d.antutuScore / 10000)}万点
                    </div>
                    <div className="text-[11px] text-indigo-700 font-bold">
                      GPU 約{Math.round((d.antutuGpuScore || 0) / 10000)}万点
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  搭載チップ (SoC)
                </td>
                {compareItems.map((d) => (
                  <td key={d.id} className="p-3 border-r border-slate-100 font-semibold text-slate-800">
                    {d.cpu}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  RAM / ROM / microSD
                </td>
                {compareItems.map((d) => (
                  <td
                    key={d.id}
                    className={`p-3 border-r border-slate-100 ${
                      highlightBest && d.ram === bestMetrics.maxRam ? bestClass : ''
                    }`}
                  >
                    <div className="font-bold">
                      RAM {d.ram}GB / ROM {d.rom.map((r) => (r >= 1024 ? `${r / 1024}TB` : r)).join('/')}
                    </div>
                    <div className={`text-[11px] ${d.sdCard.startsWith('対応') ? 'text-emerald-700 font-bold' : 'text-slate-400'}`}>
                      SD: {d.sdCard}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  ディスプレイ (Hz / 輝度)
                </td>
                {compareItems.map((d) => (
                  <td
                    key={d.id}
                    className={`p-3 border-r border-slate-100 ${
                      highlightBest &&
                      d.refreshRate === bestMetrics.maxRefresh &&
                      d.brightness === bestMetrics.maxBrightness
                        ? bestClass
                        : ''
                    }`}
                  >
                    <div className="font-bold text-indigo-800">
                      {d.refreshRate}Hz / {d.brightness}nits
                    </div>
                    <div className="text-[11px] text-slate-600">{d.displayText}</div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  カメラ・専用光学望遠
                </td>
                {compareItems.map((d) => (
                  <td key={d.id} className="p-3 border-r border-slate-100">
                    <div className={`font-bold ${d.hasTelephoto ? 'text-amber-700' : 'text-slate-500'}`}>
                      {d.hasTelephoto ? `専用光学${d.telephotoZoom}倍望遠` : '専用望遠なし'}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{d.cameraText}</div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  電池持ち
                </td>
                {compareItems.map((d) => (
                  <td
                    key={d.id}
                    className={`p-3 border-r border-slate-100 ${
                      highlightBest && d.scores.battery === bestMetrics.maxBat ? bestClass : ''
                    }`}
                  >
                    <div className="font-extrabold text-emerald-800">
                      ★{d.scores.battery.toFixed(1)} ・ {d.batteryLifeSummary}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{d.batteryText}</div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  OSサポート終了時期
                </td>
                {compareItems.map((d) => (
                  <td
                    key={d.id}
                    className={`p-3 border-r border-slate-100 ${
                      highlightBest && d.osSupportEndYear === bestMetrics.maxSupportYear ? bestClass : ''
                    }`}
                  >
                    <div className="font-extrabold text-indigo-800">{d.osSupportEnd}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{d.osSupportDetail}</div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  重量 / 防水 / 認証・FeliCa
                </td>
                {compareItems.map((d) => (
                  <td
                    key={d.id}
                    className={`p-3 border-r border-slate-100 ${
                      highlightBest && d.weight === bestMetrics.minWeight ? bestClass : ''
                    }`}
                  >
                    <div className="font-bold">{d.weight}g ({d.waterproof.split(' ')[0]})</div>
                    <div className="text-[11px] text-slate-600">{d.biometrics}</div>
                    <div className="text-[11px] text-slate-600">{d.felica}</div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="sticky left-0 bg-white p-3 font-bold text-slate-700 border-r border-slate-200">
                  取扱キャリア
                </td>
                {compareItems.map((d) => (
                  <td key={d.id} className="p-3 border-r border-slate-100">
                    <div className="flex flex-wrap gap-1">
                      {d.carriers.map((c) => (
                        <span
                          key={c}
                          className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${
                            CARRIER_INFO[c]?.bg || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {CARRIER_INFO[c]?.short || c}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
        </>
      )}
    </div>
  );
}
