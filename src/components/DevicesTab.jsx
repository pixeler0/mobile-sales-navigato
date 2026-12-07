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
  Smartphone,
  Flame,
  RotateCcw,
  FileText,
  BatteryCharging,
  ShieldCheck
} from 'lucide-react';
import { CARRIER_INFO, MAKERS, TIER_INFO } from '../data/carriers.js';
import { getBenchmarkGrade } from '../utils/deviceEngine.js';
import { DeviceVisual, CrossOsBenchmarkGrid } from './DeviceVisual.jsx';

export function DevicesTab({
  allDevices,
  scoredDevices,
  deviceState,
  setDeviceState,
  selectedPlan,
  selectedDeviceId,
  setSelectedDeviceId,
  customImages,
  openImageModal,
  compareList,
  toggleCompareItem,
  onResetDeviceConditions,
  onCompareTop10,
  onLoadPresetCompare,
  onOpenRubric,
  onOpenProposalMemo,
  showToast
}) {
  const [expandedDeviceId, setExpandedDeviceId] = useState(null);
  const [showAllDevices, setShowAllDevices] = useState(false);

  const visibleDevices = useMemo(
    () => (showAllDevices ? scoredDevices.slice(0, 20) : scoredDevices.slice(0, 10)),
    [scoredDevices, showAllDevices]
  );

  const hasAnyDeviceFilter = Boolean(
    deviceState.gameMode ||
      deviceState.cameraMode ||
      deviceState.prioBattery ||
      deviceState.prioLight ||
      deviceState.prioCost ||
      deviceState.prioRom ||
      deviceState.prioSenior ||
      deviceState.prioFoldable ||
      deviceState.makers.length !== MAKERS.length ||
      (!deviceState.syncCarrierWithPlan && !deviceState.manualCarriers.includes('ALL'))
  );

  const toggleMaker = (maker) => {
    setDeviceState((prev) => {
      const exists = prev.makers.includes(maker);
      if (exists && prev.makers.length <= 1) {
        showToast('最低1つのメーカーを選択してください');
        return prev;
      }
      return {
        ...prev,
        makers: exists ? prev.makers.filter((m) => m !== maker) : [...prev.makers, maker]
      };
    });
  };

  // 同一メーカー内のティア上下比較インサイト（3DMark WLE + GB6基準対応）
  const tierInsight = useMemo(() => {
    const topDevice = visibleDevices[0];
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
  }, [visibleDevices, allDevices, deviceState.prioFoldable]);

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
      {/* 1. 端末条件ヒアリングパネル（独立ページ・初期未選択） */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-indigo-600" />
              端末のご希望条件
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ゲーム・カメラ・重視ポイント・メーカー・取扱キャリアで49機種から最適なモデルを診断します
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {hasAnyDeviceFilter && (
              <button
                type="button"
                onClick={onResetDeviceConditions}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-bold text-slate-600 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                クリア
              </button>
            )}
            <button
              type="button"
              onClick={onOpenRubric}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-indigo-600" />
              評価基準
            </button>
            <button
              type="button"
              onClick={onCompareTop10}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              上位10機種を比較
            </button>
          </div>
        </div>

        {/* ゲーム & カメラ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-extrabold text-slate-800 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-600" />
                ゲーム・動作快適度
              </label>
              {deviceState.gameMode && (
                <button
                  type="button"
                  onClick={() => setDeviceState((d) => ({ ...d, gameMode: '' }))}
                  className="text-[11px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  解除
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'none', label: 'ほぼしない', sub: 'SNS・連絡中心' },
                { id: 'light', label: 'ライト〜中量級', sub: 'パズル・普段使い' },
                { id: 'heavy', label: '3Dゲーム快適', sub: '原神 中〜高画質' },
                { id: 'pro', label: 'ガチ最高設定', sub: '120Hz・高冷却' }
              ].map((g) => {
                const active = deviceState.gameMode === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() =>
                      setDeviceState((d) => ({ ...d, gameMode: active ? '' : g.id }))
                    }
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-950 font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{g.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{g.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-extrabold text-slate-800 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-indigo-600" />
                カメラ・ズーム希望
              </label>
              {deviceState.cameraMode && (
                <button
                  type="button"
                  onClick={() => setDeviceState((d) => ({ ...d, cameraMode: '' }))}
                  className="text-[11px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  解除
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'basic', label: '日常メモ程度' },
                { id: 'good', label: '夜景・人物綺麗に' },
                { id: 'telephoto', label: '光学望遠重視' }
              ].map((c) => {
                const active = deviceState.cameraMode === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setDeviceState((d) => ({ ...d, cameraMode: active ? '' : c.id }))
                    }
                    className={`py-3 px-2 rounded-xl border font-bold text-center transition cursor-pointer ${
                      active
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-950'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 重視ポイント */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <label className="font-extrabold text-slate-800 block">重視ポイント（複数選択可）</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              { key: 'prioBattery', label: '電池持ち重視' },
              { key: 'prioLight', label: '軽量（180g以下）' },
              { key: 'prioCost', label: 'コスパ重視' },
              { key: 'prioRom', label: 'ROM 256GB〜' },
              { key: 'prioSenior', label: 'シニア機優先' },
              { key: 'prioFoldable', label: '折りたたみ候補' }
            ].map((item) => (
              <label
                key={item.key}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer font-semibold ${
                  deviceState[item.key]
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={Boolean(deviceState[item.key])}
                  onChange={(e) =>
                    setDeviceState((d) => ({ ...d, [item.key]: e.target.checked }))
                  }
                  className="rounded text-emerald-600 cursor-pointer"
                />
                <span className="truncate">{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* メーカー & 販売取扱チャネル */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-slate-800">対象メーカー</span>
              <div className="flex gap-1.5">
                {[
                  { id: 'ALL', label: 'すべて', val: [...MAKERS] },
                  { id: 'BIG3', label: '3大ブランド', val: ['iPhone', 'GALAXY', 'Pixel'] },
                  { id: 'IOS', label: 'iPhoneのみ', val: ['iPhone'] },
                  { id: 'ANDROID', label: 'Androidのみ', val: MAKERS.filter((m) => m !== 'iPhone') }
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setDeviceState((d) => ({ ...d, makers: preset.val }))}
                    className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-indigo-100 text-[11px] font-bold text-slate-700 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MAKERS.map((m) => {
                const active = deviceState.makers.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleMaker(m)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-400 border-slate-200 line-through'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-slate-800">販売取扱チャネル絞込</span>
              {selectedPlan && (
                <button
                  type="button"
                  onClick={() =>
                    setDeviceState((d) => ({
                      ...d,
                      syncCarrierWithPlan: !d.syncCarrierWithPlan
                    }))
                  }
                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                    deviceState.syncCarrierWithPlan
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {deviceState.syncCarrierWithPlan
                    ? `プラン連動中 (${selectedPlan.carrierStyle.name})`
                    : `選択中プラン(${selectedPlan.carrierStyle.name})に連動`}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => toggleManualCarrier('ALL')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  !deviceState.syncCarrierWithPlan && deviceState.manualCarriers.includes('ALL')
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                全キャリア
              </button>
              {Object.keys(CARRIER_INFO).map((cKey) => {
                const active =
                  !deviceState.syncCarrierWithPlan &&
                  deviceState.manualCarriers.includes(cKey);
                return (
                  <button
                    key={cKey}
                    type="button"
                    onClick={() => toggleManualCarrier(cKey)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      active ? CARRIER_INFO[cKey].bg : 'bg-white text-slate-500 border-slate-200'
                    }`}
                  >
                    {CARRIER_INFO[cKey].label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 同一メーカー内のティア上下比較インサイト（条件選択時のみ表示してスッキリ） */}
      {hasAnyDeviceFilter && tierInsight && (
        <section className="bg-indigo-50/60 rounded-2xl border border-indigo-200 p-4 sm:p-5 space-y-3">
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
              type="button"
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

      {/* 2. おすすめスマホリスト */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              {hasAnyDeviceFilter
                ? `条件に合うおすすめスマートフォン（全${scoredDevices.length}候補）`
                : `総合バランス順 おすすめスマートフォン（全${scoredDevices.length}機種）`}
            </h3>
            <p className="text-xs text-slate-500">
              {hasAnyDeviceFilter
                ? 'Geekbench 6（CPU）＋ 3DMark WLE・持続率（GPU）＋ AnTuTu併記'
                : '上の条件を選ぶと、お客様の用途に合わせて順位と理由が自動で最適化されます'}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {visibleDevices.map((d, idx) => {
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
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                  <div className="flex flex-col items-center shrink-0">
                    <div className="relative bg-slate-50 rounded-2xl p-2 border border-slate-200/80">
                      <span
                        className={`absolute -top-2.5 -left-2.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold border shadow-xs ${
                          idx === 0
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-slate-800 text-white border-slate-700'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <DeviceVisual
                        device={d}
                        customImage={customImages[d.id]}
                        sizeClass="w-24 h-28"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => openImageModal(d.id)}
                      className="mt-2 text-[11px] font-bold text-slate-400 hover:text-indigo-600 flex items-center gap-1 cursor-pointer"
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
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${tierMeta.badgeClass}`}>
                            {tierMeta.label}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${grade.badgeClass}`}>
                            性能 {grade.grade}
                          </span>
                          {d.hasTelephoto && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-amber-100 text-amber-900">
                              光学{d.telephotoZoom}x望遠
                            </span>
                          )}
                        </div>
                        <h4 className="text-lg font-extrabold text-slate-900 mt-1">{d.name}</h4>
                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {d.weight}g ・ {d.refreshRate}Hz ・ RAM {d.ram}GB ・ ROM {d.rom.map((r) => (r >= 1024 ? `${r / 1024}TB` : r)).join('/')}GB
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] font-bold">
                          <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md tabular-nums">
                            <BatteryCharging className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            電池 ★{d.scores.battery.toFixed(1)}・{d.batteryLifeSummary}
                          </span>
                          <span className="inline-flex items-center gap-1 text-indigo-800 bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded-md tabular-nums">
                            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            OSサポート: {d.osSupportEnd}
                          </span>
                        </div>
                      </div>

                      <div className="text-right tabular-nums">
                        {hasAnyDeviceFilter && (
                          <div className="inline-flex items-center gap-1 bg-indigo-600 text-white px-2.5 py-0.5 rounded-lg text-xs font-extrabold mb-1">
                            一致 {d.matchPercent}%
                          </div>
                        )}
                        <div className="text-base font-black text-slate-900">
                          SIMフリー {d.price.toLocaleString()}
                          <span className="text-xs font-bold">円〜</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {tierMeta.priceRange}クラス
                        </div>
                      </div>
                    </div>

                    {/* 取扱キャリアバッジ */}
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[11px] text-slate-400 font-semibold mr-1">取扱:</span>
                      {d.carriers.map((cKey) => {
                        const cMeta = CARRIER_INFO[cKey];
                        if (!cMeta) return null;
                        return (
                          <span
                            key={cKey}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${cMeta.bg}`}
                          >
                            {cMeta.label}
                          </span>
                        );
                      })}
                    </div>

                    {/* 理由と注意 + アクション */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">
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
                          type="button"
                          onClick={() => setExpandedDeviceId(isExpanded ? null : d.id)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        >
                          性能・詳細スペック
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompareItem(d.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                            inCompare
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {inCompare ? '比較から外す' : '＋ 比較表へ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDeviceId(d.id);
                            onOpenProposalMemo();
                            showToast(`「${d.name}」を提案メモにセットしました`);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          {isSelected ? '提案中✓' : '提案メモへ'}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="space-y-3 pt-2">
                        <CrossOsBenchmarkGrid device={d} />
                        <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-700">
                          <div><strong className="text-slate-900">画面:</strong> {d.displayText}</div>
                          <div><strong className="text-slate-900">カメラ:</strong> {d.cameraText}</div>
                          <div><strong className="text-slate-900">電池持ち:</strong> ★{d.scores.battery.toFixed(1)} / {d.batteryText}</div>
                          <div><strong className="text-slate-900">OSサポート終了時期:</strong> {d.osSupportEnd}（{d.osSupportDetail}）</div>
                          <div><strong className="text-slate-900">ゲーム所見:</strong> {d.gameText}</div>
                          <div><strong className="text-slate-900">microSD:</strong> {d.sdCard}</div>
                          <div><strong className="text-slate-900">認証/FeliCa:</strong> {d.biometrics} / {d.felica}</div>
                          <div><strong className="text-slate-900">サイズ/防水:</strong> {d.dimensions} ({d.weight}g / {d.waterproof})</div>
                          <div className="md:col-span-2"><strong className="text-slate-900">その他:</strong> {d.otherText}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {scoredDevices.length > 10 && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setShowAllDevices((v) => !v)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
            >
              {showAllDevices ? '上位10機種に戻す' : 'さらに表示（最大20機種）'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
