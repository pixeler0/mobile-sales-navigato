import React, { useMemo, useState } from 'react';
import {
  Camera,
  Scale,
  CheckCircle2,
  AlertTriangle,
  PiggyBank,
  Award,
  ChevronDown,
  ChevronUp,
  Smartphone
} from 'lucide-react';
import { CARRIER_INFO, TIER_INFO } from '../data/carriers.js';
import { getBenchmarkGrade } from '../utils/deviceEngine.js';
import { DeviceVisual, CrossOsBenchmarkGrid } from './DeviceVisual.jsx';

export function DevicesTab({
  allDevices,
  scoredDevices,
  deviceState,
  setDeviceState,
  selectedDeviceId,
  setSelectedDeviceId,
  customImages,
  openImageModal,
  compareList,
  toggleCompareItem,
  onCompareTop10,
  onLoadPresetCompare,
  onOpenRubric,
  onSelectForCounter,
  showToast
}) {
  const [expandedDeviceId, setExpandedDeviceId] = useState(null);

  const top10Devices = useMemo(() => scoredDevices.slice(0, 10), [scoredDevices]);

  // 同一メーカー内のティア上下比較インサイト（3DMark WLE + GB6基準対応）
  const tierInsight = useMemo(() => {
    const topDevice = top10Devices[0];
    if (!topDevice) return null;

    const sameMakerDevices = allDevices
      .filter((d) => {
        if (d.maker !== topDevice.maker || d.id === topDevice.id) return false;
        if (!deviceState.prioFoldable && d.isFold) return false;
        return true;
      })
      .sort((a, b) => a.price - b.price);

    if (sameMakerDevices.length === 0) return null;

    const higherModel = sameMakerDevices.find((d) => d.price > topDevice.price);
    const lowerModels = sameMakerDevices.filter((d) => d.price < topDevice.price);
    const lowerModel = lowerModels.length > 0 ? lowerModels[lowerModels.length - 1] : null;
    const compareTargets = [higherModel, lowerModel].filter(Boolean);
    if (compareTargets.length === 0) return null;

    return {
      topDevice,
      compareTargets,
      presetIds: [topDevice.id, ...compareTargets.map((c) => c.id)]
    };
  }, [top10Devices, allDevices, deviceState.prioFoldable]);

  const toggleManualCarrier = (cKey) => {
    setDeviceState((prev) => {
      if (cKey === 'ALL') {
        return { ...prev, syncCarrierWithPlan: false, manualCarriers: ['ALL'] };
      }
      const base = prev.manualCarriers.filter((c) => c !== 'ALL');
      const next = base.includes(cKey) ? base.filter((c) => c !== cKey) : [...base, cKey];
      return {
        ...prev,
        syncCarrierWithPlan: false,
        manualCarriers: next.length === 0 ? ['ALL'] : next
      };
    });
  };

  return (
    <div className="space-y-5">
      {/* 販売チャネル・OS横断基準ヘッダーバー */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-extrabold text-slate-800 flex items-center gap-1">
            <Smartphone className="w-4 h-4 text-indigo-600" />
            販売取扱チャネル絞込:
          </span>
          <button
            onClick={() =>
              setDeviceState((d) => ({ ...d, syncCarrierWithPlan: !d.syncCarrierWithPlan }))
            }
            className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
              deviceState.syncCarrierWithPlan
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            {deviceState.syncCarrierWithPlan ? '選択プランキャリアに自動連動中' : 'プラン連動OFF'}
          </button>

          {!deviceState.syncCarrierWithPlan && (
            <>
              <button
                onClick={() => toggleManualCarrier('ALL')}
                className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                  deviceState.manualCarriers.includes('ALL')
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                全キャリア
              </button>
              {Object.keys(CARRIER_INFO).map((cKey) => {
                const active = deviceState.manualCarriers.includes(cKey);
                return (
                  <button
                    key={cKey}
                    onClick={() => toggleManualCarrier(cKey)}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      active ? CARRIER_INFO[cKey].bg : 'bg-white text-slate-500 border-slate-200'
                    }`}
                  >
                    {CARRIER_INFO[cKey].label}
                  </button>
                );
              })}
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenRubric}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-indigo-600" />
            評価基準・OS比較ルール
          </button>
          <button
            onClick={onCompareTop10}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5" />
            上位10機種を横並び比較
          </button>
        </div>
      </section>

      {/* 同一メーカー内のティア上下比較インサイト */}
      {tierInsight && (
        <section className="bg-indigo-50/70 rounded-2xl border border-indigo-200 p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-extrabold text-indigo-700 uppercase tracking-wider">
                UPSELL / DOWNSELL GUIDE（同一メーカー上位・下位比較）
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                1位「{tierInsight.topDevice.name}」と同シリーズ上下モデルの差額・性能差
              </h3>
            </div>
            <button
              onClick={() => onLoadPresetCompare(tierInsight.presetIds)}
              className="self-start px-3 py-1.5 rounded-xl bg-white border border-indigo-300 text-indigo-800 text-xs font-extrabold hover:bg-indigo-100 flex items-center gap-1.5 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              この{tierInsight.presetIds.length}機種を比較表へ送る
            </button>
          </div>

          <div
            className={`grid grid-cols-1 ${
              tierInsight.compareTargets.length > 1 ? 'md:grid-cols-2' : ''
            } gap-3 text-xs`}
          >
            {tierInsight.compareTargets.map((target) => {
              const isHigher = target.price > tierInsight.topDevice.price;
              const diff = Math.abs(target.price - tierInsight.topDevice.price);
              return (
                <div
                  key={target.id}
                  className={`bg-white rounded-xl p-3.5 border ${
                    isHigher ? 'border-amber-300' : 'border-indigo-200'
                  } space-y-2`}
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          isHigher
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-indigo-600 text-white'
                        }`}
                      >
                        {isHigher ? '▲ 1ランク上' : '▼ 1ランク下'}
                      </span>
                      <span className="font-extrabold text-slate-900 text-sm">
                        {target.name}
                      </span>
                    </div>
                    <span
                      className={`font-extrabold tabular-nums ${
                        isHigher ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {isHigher ? `+${diff.toLocaleString()}円` : `-${diff.toLocaleString()}円`}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 tabular-nums">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">SIMフリー参考</span>
                      <span className="font-bold text-slate-800">
                        {target.price.toLocaleString()}円
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">望遠レンズ</span>
                      <span
                        className={`font-bold ${
                          target.hasTelephoto ? 'text-amber-700' : 'text-slate-600'
                        }`}
                      >
                        {target.hasTelephoto ? `光学${target.telephotoZoom}倍` : 'なし(クロップ)'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">
                        WLE / GB6単体
                      </span>
                      <span className="font-bold text-indigo-700">
                        {target.threeDMarkWLE.toLocaleString()} / {target.geekbenchSingle.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg">
                    {isHigher ? (
                      <span>
                        SIMフリー参考で<strong>+{diff.toLocaleString()}円</strong>レンジUP、
                        {target.hasTelephoto && !tierInsight.topDevice.hasTelephoto
                          ? `専用光学${target.telephotoZoom}倍望遠を追加でき、`
                          : ''}
                        3DMark WLEが{tierInsight.topDevice.threeDMarkWLE.toLocaleString()}→
                        <strong>{target.threeDMarkWLE.toLocaleString()}</strong>（{target.refreshRate}Hz / RAM {target.ram}GB）へ向上。
                      </span>
                    ) : (
                      <span className="flex items-start gap-1">
                        <PiggyBank className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          SIMフリー参考で<strong>{diff.toLocaleString()}円下位レンジ</strong>。
                          3DMark WLEは{tierInsight.topDevice.threeDMarkWLE.toLocaleString()}→
                          <strong>{target.threeDMarkWLE.toLocaleString()}</strong>、GB6単体 {target.geekbenchSingle.toLocaleString()}点。
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* おすすめスマホ TOP10 全詳細リスト */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              条件に合うおすすめスマートフォン TOP10（全{scoredDevices.length}候補中）
            </h2>
            <p className="text-xs text-slate-500">
              Geekbench 6（OS共通CPU）＋ 3DMark WLE・持続率（OS共通GPU）＋ AnTuTu併記
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {top10Devices.map((d, idx) => {
            const tierMeta = TIER_INFO[d.tier] || TIER_INFO.Middle;
            const grade = getBenchmarkGrade(d);
            const inCompare = compareList.includes(d.id);
            const isSelected = selectedDeviceId === d.id;
            const isExpanded = expandedDeviceId === d.id;

            return (
              <div
                key={d.id}
                className={`rounded-2xl border p-4 sm:p-5 transition ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-500/20'
                    : idx === 0
                    ? 'border-indigo-300 bg-slate-50/30'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                  <div className="flex flex-col items-center shrink-0">
                    <div className="relative bg-slate-50 rounded-2xl p-2 border border-slate-200/80">
                      <span
                        className={`absolute -top-2.5 -left-2.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold border shadow-xs ${
                          idx === 0
                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                            : idx === 1
                            ? 'bg-slate-200 text-slate-800 border-slate-300'
                            : idx === 2
                            ? 'bg-orange-200 text-orange-950 border-orange-300'
                            : 'bg-indigo-100 text-indigo-900 border-indigo-200'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <DeviceVisual
                        device={d}
                        customImage={customImages[d.id]}
                        sizeClass="w-28 h-32"
                      />
                    </div>
                    <button
                      onClick={() => openImageModal(d.id)}
                      className="mt-2 text-[11px] font-bold text-slate-500 hover:text-indigo-600 flex items-center gap-1 cursor-pointer"
                    >
                      <Camera className="w-3 h-3" />
                      画像差替
                    </button>
                  </div>

                  <div className="flex-grow w-full space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
                              d.os === 'iOS' ? 'bg-slate-900 text-white' : 'bg-emerald-700 text-white'
                            }`}
                          >
                            {d.os}
                          </span>
                          <span className="text-xs font-extrabold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            {d.brand || d.maker}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${tierMeta.badgeClass}`}>
                            {tierMeta.label}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${grade.badgeClass}`}>
                            {grade.grade}: {grade.label}
                          </span>
                          {d.hasTelephoto ? (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                              光学{d.telephotoZoom}x望遠
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                              専用望遠なし
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900 mt-1">{d.name}</h3>
                      </div>

                      <div className="text-right tabular-nums">
                        <div className="inline-flex items-center gap-1 bg-indigo-600 text-white px-2.5 py-1 rounded-xl text-xs font-extrabold">
                          <span>マッチ度 {d.matchPercent}%</span>
                        </div>
                        <div className="text-xs font-extrabold text-slate-700 mt-1">
                          SIMフリー参考 {d.price.toLocaleString()}円〜
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {tierMeta.priceRange}クラス（実売はキャリアで変動）
                        </div>
                      </div>
                    </div>

                    {/* 取扱キャリアバッジ */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-400 font-semibold mr-1">取扱キャリア:</span>
                      {Object.keys(CARRIER_INFO).map((cKey) => {
                        const has = d.carriers.includes(cKey);
                        const cMeta = CARRIER_INFO[cKey];
                        return has ? (
                          <span key={cKey} className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${cMeta.bg}`}>
                            {cMeta.label}
                          </span>
                        ) : (
                          <span
                            key={cKey}
                            className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-50 text-slate-300 border border-slate-100 line-through"
                          >
                            {cMeta.short}
                          </span>
                        );
                      })}
                    </div>

                    {/* OS横断ベンチマーク詳細パネル */}
                    <CrossOsBenchmarkGrid device={d} />

                    {/* ハードウェア主要4項目 */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-bold">ROM / RAM</span>
                        <span className="font-bold text-slate-800 block tabular-nums">
                          {d.rom.map((r) => (r >= 1024 ? `${r / 1024}TB` : r)).join('/')}GB / {d.ram}GB
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-bold">microSDカード</span>
                        <span className={`font-bold block ${d.sdCard.startsWith('対応') ? 'text-emerald-700' : 'text-slate-500'}`}>
                          {d.sdCard}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-bold">ディスプレイ</span>
                        <span className="font-bold text-indigo-700 block tabular-nums">
                          {d.refreshRate}Hz / {d.brightness}nits
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-bold">重量・防水</span>
                        <span className="font-bold text-slate-800 block tabular-nums">
                          {d.weight}g ({d.waterproof.split(' ')[0]})
                        </span>
                      </div>
                    </div>

                    {/* 6評価軸★バッジ */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                        CPU ★{d.scores.cpu.toFixed(1)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                        ゲーム ★{d.scores.game.toFixed(1)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                        カメラ ★{d.scores.camera.toFixed(1)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                        望遠 ★{(d.scores.telephoto || 2.5).toFixed(1)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                        電池 ★{d.scores.battery.toFixed(1)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                        コスパ ★{d.scores.cost.toFixed(1)}
                      </span>
                    </div>

                    {/* 理由と注意 + アクション */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-100">
                      <div className="space-y-1 text-xs">
                        {d.reasons.map((r, rIdx) => (
                          <div key={rIdx} className="flex items-start gap-1.5 text-emerald-800 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </div>
                        ))}
                        {d.warnings.map((w, wIdx) => (
                          <div key={wIdx} className="flex items-start gap-1.5 text-amber-800 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span>{w}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => setExpandedDeviceId(isExpanded ? null : d.id)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        >
                          詳細スペック
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => toggleCompareItem(d.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                            inCompare
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {inCompare ? '比較表から外す' : '＋ 比較表へ'}
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDeviceId(d.id);
                            onSelectForCounter(d.id);
                            showToast(`「${d.name}」を窓口見積にセットしました`);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                        >
                          {isSelected ? '見積セット済✓' : 'この機種で見積る'}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-700">
                        <div><strong className="text-slate-900">画面:</strong> {d.displayText}</div>
                        <div><strong className="text-slate-900">カメラ:</strong> {d.cameraText}</div>
                        <div><strong className="text-slate-900">電池:</strong> {d.batteryText}</div>
                        <div><strong className="text-slate-900">ゲーム所見:</strong> {d.gameText}</div>
                        <div><strong className="text-slate-900">認証/FeliCa:</strong> {d.biometrics} / {d.felica}</div>
                        <div><strong className="text-slate-900">サイズ:</strong> {d.dimensions} ({d.weight}g)</div>
                        <div className="md:col-span-2"><strong className="text-slate-900">その他:</strong> {d.otherText}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
