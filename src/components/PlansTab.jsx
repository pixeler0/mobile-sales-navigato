import React, { useState } from 'react';
import {
  Sparkles,
  TrendingDown,
  CheckCircle2,
  ChevronUp,
  ChevronDown,
  Table,
  Info,
  Coins,
  Filter
} from 'lucide-react';
import { ALL_CARRIER_KEYS, CARRIER_STYLES, PRESETS } from '../data/carriers.js';

export function PlansTab({
  planState,
  setPlanState,
  evaluatedPlans,
  rawEvaluatedCount,
  selectedPlanId,
  setSelectedPlanId,
  includeLimitedDiscount,
  setIncludeLimitedDiscount,
  onOpenSpreadsheetForPlan,
  onSelectForCounter,
  onGoToHearing,
  showToast
}) {
  const [filterSingleOnly, setFilterSingleOnly] = useState(false);
  const [filterStoreOnly, setFilterStoreOnly] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');
  const [expandedPlanId, setExpandedPlanId] = useState(null);

  const toggleExcludedCarrier = (cKey) => {
    setPlanState((prev) => {
      const exists = prev.excludedCarriers.includes(cKey);
      return {
        ...prev,
        excludedCarriers: exists
          ? prev.excludedCarriers.filter((k) => k !== cKey)
          : [...prev.excludedCarriers, cKey]
      };
    });
  };

  const applyPlanPreset = (preset) => {
    setPlanState((prev) => ({
      ...prev,
      ...preset.state,
      excludedCarriers: [],
      zouryoMode: prev.zouryoMode || 'auto'
    }));
    showToast(`プラン想定「${preset.label}」を反映しました`);
  };

  // 表示用のフィルタ＆ソート適用
  const displayPlans = evaluatedPlans
    .filter((p) => (!filterSingleOnly || p.isSingleFriendly) && (!filterStoreOnly || p.hasStoreSupport))
    .map((p) => ({
      ...p,
      activePayment: includeLimitedDiscount ? p.firstYearPayment : p.monthlyPayment,
      activeEffective: includeLimitedDiscount ? p.firstYearEffectivePrice : p.effectivePrice,
      activeMatchScore: includeLimitedDiscount ? p.firstYearMatchScore : p.matchScore,
      activeMatchBreakdown: includeLimitedDiscount ? p.firstYearMatchBreakdown : p.matchBreakdown
    }))
    .sort((a, b) => {
      if (sortBy === 'effective') return a.activeEffective - b.activeEffective || b.activeMatchScore - a.activeMatchScore;
      if (sortBy === 'payment') return a.activePayment - b.activePayment || b.activeMatchScore - a.activeMatchScore;
      if (b.activeMatchScore !== a.activeMatchScore) return b.activeMatchScore - a.activeMatchScore;
      return a.activeEffective - b.activeEffective;
    });

  const bestPlan = displayPlans.find((p) => p.id === selectedPlanId) || displayPlans[0] || null;
  const top3Plans = displayPlans.slice(0, 3);
  const numericCurrentBill = Number(planState.currentBill) || 0;
  const annualSavings =
    bestPlan && numericCurrentBill > 0
      ? Math.max(0, (numericCurrentBill - bestPlan.activePayment) * 12)
      : 0;

  return (
    <div className="space-y-5">
      {/* 上部コントロールバー（プリセット・増量OP・ポイ活・除外キャリア） */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-extrabold text-slate-900">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>通信プラン詳細シミュレーター（全{rawEvaluatedCount}件評価済み）</span>
          </div>
          <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeLimitedDiscount}
              onChange={(e) => setIncludeLimitedDiscount(e.target.checked)}
              className="rounded text-indigo-600 cursor-pointer"
            />
            <span>期間限定割（1年間割・U22・60歳以上割・増量OP 7カ月無料）を価格順/実質に反映</span>
          </label>
        </div>

        {/* プランプリセット */}
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((pr) => (
            <button
              key={pr.id}
              onClick={() => applyPlanPreset(pr)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 text-left cursor-pointer transition"
            >
              <div className="font-bold text-slate-800">{pr.label}</div>
            </button>
          ))}
        </div>

        {/* 増量OP / ポイ活月間決済 / Rakuten Link / 除外キャリア */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              UQ / Y!mobile データ増量オプション判定
            </label>
            <div className="flex gap-1">
              {[
                { id: 'auto', label: '容量不足時のみ自動' },
                { id: 'always', label: '常に付ける' },
                { id: 'off', label: '付けない' }
              ].map((zm) => (
                <button
                  key={zm.id}
                  onClick={() => setPlanState((p) => ({ ...p, zouryoMode: zm.id }))}
                  className={`flex-1 py-1.5 px-2 rounded-lg font-bold border cursor-pointer ${
                    planState.zouryoMode === zm.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-300'
                  }`}
                >
                  {zm.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1 flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              ポイ活還元試算用 カード月間決済額
            </label>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={200000}
                step={10000}
                value={planState.monthlySpend}
                onChange={(e) =>
                  setPlanState((p) => ({ ...p, monthlySpend: Number(e.target.value) }))
                }
                className="flex-1 accent-indigo-600 cursor-pointer"
              />
              <span className="font-extrabold text-slate-900 tabular-nums w-20 text-right">
                {(planState.monthlySpend / 10000).toFixed(0)}万円/月
              </span>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              提案対象キャリア（クリックで除外切替）
            </label>
            <div className="flex flex-wrap gap-1">
              {ALL_CARRIER_KEYS.map((cKey) => {
                const excluded = planState.excludedCarriers.includes(cKey);
                const style = CARRIER_STYLES[cKey];
                return (
                  <button
                    key={cKey}
                    onClick={() => toggleExcludedCarrier(cKey)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold border cursor-pointer ${
                      excluded
                        ? 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                        : style.badgeBg
                    }`}
                  >
                    {style.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {bestPlan ? (
        <>
          {/* 選択中または#1 プラン詳細ヒーローカード */}
          <section className="bg-white rounded-2xl border-2 border-indigo-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${bestPlan.carrierStyle.badgeBg}`}
                  >
                    {bestPlan.carrierStyle.name}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-indigo-600 text-white">
                    マッチ度 {bestPlan.activeMatchScore}%
                  </span>
                  {bestPlan.isSingleFriendly && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200">
                      単身・セット割不要
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-black text-slate-900">{bestPlan.name}</h2>
                <p className="text-xs text-slate-500">
                  容量: {bestPlan.dataLabel} ／ 通話: {bestPlan.callNote}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right tabular-nums">
                  <div className="text-xs text-slate-500 font-bold">
                    毎月お支払額 (ポイント前)
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    {bestPlan.activePayment.toLocaleString()}
                    <span className="text-sm font-bold ml-0.5">円/月</span>
                  </div>
                  {bestPlan.perkValue > 0 && (
                    <div className="text-xs font-extrabold text-indigo-700">
                      特典考慮実質: {bestPlan.activeEffective.toLocaleString()}円/月
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    onSelectForCounter(bestPlan.id);
                    showToast(`「${bestPlan.name}」を窓口見積にセットしました`);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer shrink-0"
                >
                  見積セットへ
                </button>
              </div>
            </div>

            {/* 4軸マッチ度内訳 */}
            {bestPlan.activeMatchBreakdown && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  { label: '① 容量適合', val: bestPlan.activeMatchBreakdown.dataFitScore, max: 35 },
                  { label: '② 通話適合', val: bestPlan.activeMatchBreakdown.callFitScore, max: 20 },
                  { label: '③ 条件・環境', val: bestPlan.activeMatchBreakdown.conditionFitScore, max: 30 },
                  { label: '④ 料金コスパ', val: bestPlan.activeMatchBreakdown.priceFitScore, max: 15 }
                ].map((ax, i) => (
                  <div key={i} className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
                    <div className="flex justify-between font-bold text-slate-700">
                      <span>{ax.label}</span>
                      <span className="tabular-nums text-indigo-700">
                        {ax.val}/{ax.max}
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${Math.round((ax.val / ax.max) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 3段階タイムライン */}
            {(bestPlan.limitedDiscounts.length > 0 || bestPlan.zouryoApplied) && (
              <div className="bg-amber-50/70 rounded-xl p-3.5 border border-amber-200 space-y-2">
                <div className="text-xs font-extrabold text-amber-950">
                  時期別 通信料金推移シミュレーション（期間限定割・増量OP無料反映）
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
                  <div className="bg-white rounded-xl p-2.5 border border-amber-200">
                    <div className="text-[11px] font-bold text-rose-700">
                      {bestPlan.is3MonthLimited ? '① 1〜3カ月目' : '① 1〜7カ月目'}
                    </div>
                    <div className="text-base font-black text-slate-900 mt-0.5">
                      {bestPlan.firstYearPayment.toLocaleString()}円/月
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {bestPlan.zouryoApplied
                        ? '増量OP 0円適用中'
                        : bestPlan.is3MonthLimited
                        ? '最大3カ月間割引適用'
                        : '初年度割引適用'}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl p-2.5 border border-amber-200">
                    <div className="text-[11px] font-bold text-amber-700">
                      {bestPlan.is3MonthLimited ? '② 4〜12カ月目' : '② 8〜12カ月目'}
                    </div>
                    <div className="text-base font-black text-slate-900 mt-0.5">
                      {bestPlan.months8To12Payment.toLocaleString()}円/月
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {bestPlan.zouryoApplied
                        ? `増量OP +${bestPlan.zouryoFee}円`
                        : bestPlan.is3MonthLimited || bestPlan.is7MonthLimited
                        ? '期間限定割終了・通常料金'
                        : '期間限定割継続'}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl p-2.5 border border-amber-200">
                    <div className="text-[11px] font-bold text-slate-600">③ 2年目以降（通常）</div>
                    <div className="text-base font-black text-slate-900 mt-0.5">
                      {bestPlan.monthlyPayment.toLocaleString()}円/月
                    </div>
                    <div className="text-[10px] text-slate-500">期間割終了後通常料金</div>
                  </div>
                </div>
              </div>
            )}

            {annualSavings > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-bold text-emerald-950">
                  <TrendingDown className="w-4 h-4 text-emerald-600 shrink-0" />
                  現在のスマホ代（月{planState.currentBill.toLocaleString()}円）から乗り換えると…
                </span>
                <span className="text-sm font-black text-emerald-700 tabular-nums">
                  年間 約{annualSavings.toLocaleString()}円 おトク
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-1">
                <div className="font-extrabold text-slate-800 mb-1.5">料金明細（税込）</div>
                <div className="flex justify-between tabular-nums">
                  <span>基本料金：</span>
                  <span className="font-bold">{bestPlan.basePrice.toLocaleString()}円</span>
                </div>
                {bestPlan.discounts.map((d, i) => (
                  <div key={i} className="flex justify-between text-emerald-700 font-semibold tabular-nums">
                    <span>・{d.name}：</span>
                    <span>-{d.amount.toLocaleString()}円</span>
                  </div>
                ))}
                {includeLimitedDiscount &&
                  bestPlan.limitedDiscounts.map((ld, i) => (
                    <div key={i} className="flex justify-between text-rose-600 font-bold tabular-nums">
                      <span>★{ld.name}（{ld.period}）：</span>
                      <span>-{ld.amount.toLocaleString()}円</span>
                    </div>
                  ))}
                {bestPlan.callFee > 0 && (
                  <div className="flex justify-between tabular-nums">
                    <span>＋通話オプション：</span>
                    <span>+{bestPlan.callFee.toLocaleString()}円</span>
                  </div>
                )}
                {bestPlan.perkValue > 0 && (
                  <div className="flex justify-between text-indigo-700 font-bold tabular-nums">
                    <span>★ポイント還元・特典価値：</span>
                    <span>-{bestPlan.perkValue.toLocaleString()}円相当</span>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-1.5">
                <div className="font-extrabold text-slate-800 mb-1">提案ポイント・注意点</div>
                {bestPlan.reasons.map((r, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </div>
                ))}
                {bestPlan.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-amber-800 font-medium">
                    <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* TOP3 横並びカード */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {top3Plans.map((plan, idx) => (
              <div
                key={plan.id}
                onClick={() => setSelectedPlanId(plan.id)}
                className={`bg-white rounded-2xl p-4 border cursor-pointer transition flex flex-col justify-between ${
                  bestPlan.id === plan.id
                    ? 'border-indigo-600 ring-1 ring-indigo-500/30'
                    : 'border-slate-200 hover:border-indigo-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-xs font-extrabold text-indigo-700">
                      #{idx + 1} 一致 {plan.activeMatchScore}%
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${plan.carrierStyle.badgeBg}`}
                    >
                      {plan.carrierStyle.name}
                    </span>
                  </div>
                  <div className="font-extrabold text-sm text-slate-900">{plan.name}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{plan.dataLabel}</div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-baseline justify-between tabular-nums">
                  <span className="text-[11px] text-slate-500">
                    支払 {plan.activePayment.toLocaleString()}円
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    実質 {plan.activeEffective.toLocaleString()}円
                  </span>
                </div>
              </div>
            ))}
          </section>

          {/* 条件合致全プランリスト */}
          <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  条件を満たす全プラン一覧（{displayPlans.length}件）
                </h3>
                <p className="text-xs text-slate-500">
                  クリックで明細展開 ／ 「見積セット」で窓口見積に即反映
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterSingleOnly}
                    onChange={(e) => setFilterSingleOnly(e.target.checked)}
                    className="rounded text-indigo-600 cursor-pointer"
                  />
                  <span>単身向けのみ</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterStoreOnly}
                    onChange={(e) => setFilterStoreOnly(e.target.checked)}
                    className="rounded text-indigo-600 cursor-pointer"
                  />
                  <span>店舗サポートのみ</span>
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-700"
                >
                  <option value="recommended">おすすめ順（マッチ度）</option>
                  <option value="effective">実質月額が安い順</option>
                  <option value="payment">支払月額が安い順</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              {displayPlans.map((plan, idx) => {
                const isExpanded = expandedPlanId === plan.id;
                const isSelected = selectedPlanId === plan.id;
                return (
                  <div
                    key={plan.id}
                    className={`rounded-2xl border transition overflow-hidden ${
                      isSelected ? 'border-indigo-500 ring-1 ring-indigo-500/20' : 'border-slate-200'
                    }`}
                  >
                    <div
                      onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                      className="p-3.5 bg-white hover:bg-slate-50 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-extrabold text-slate-400">{idx + 1}.</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${plan.carrierStyle.badgeBg}`}
                          >
                            {plan.carrierStyle.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[11px] bg-indigo-50 text-indigo-700 border border-indigo-200 font-extrabold">
                            一致 {plan.activeMatchScore}%
                          </span>
                          {plan.isSingleFriendly && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-teal-50 text-teal-800 border border-teal-200 font-bold">
                              単身向け
                            </span>
                          )}
                          {plan.limitedDiscounts.map((ld, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-full text-[10px] bg-rose-50 text-rose-700 border border-rose-200 font-bold"
                            >
                              ★{ld.name}
                            </span>
                          ))}
                        </div>
                        <div className="font-extrabold text-sm text-slate-900">{plan.name}</div>
                        <div className="text-xs text-slate-500">
                          {plan.dataLabel} ／ {plan.callNote}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right tabular-nums">
                          <div className="text-[11px] text-slate-500">
                            支払 {plan.activePayment.toLocaleString()}円
                          </div>
                          <div className="text-lg font-black text-indigo-950">
                            実質 {plan.activeEffective.toLocaleString()}
                            <span className="text-xs font-normal ml-0.5">円/月</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectForCounter(plan.id);
                            showToast(`「${plan.name}」を見積セットに反映しました`);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                          }`}
                        >
                          {isSelected ? '選択中✓' : '見積セット'}
                        </button>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 text-xs space-y-2.5">
                        <div className="flex flex-wrap gap-3 text-[11px]">
                          <span>基本料金: {plan.basePrice.toLocaleString()}円</span>
                          {plan.discounts.map((d, i) => (
                            <span key={i} className="text-emerald-700 font-bold">
                              {d.name}: -{d.amount.toLocaleString()}円
                            </span>
                          ))}
                          {plan.limitedDiscounts.map((ld, i) => (
                            <span key={i} className="text-rose-600 font-bold">
                              {ld.name}({ld.period}): -{ld.amount.toLocaleString()}円
                            </span>
                          ))}
                        </div>
                        <div className="flex justify-end">
                          <button
                            onClick={() => onOpenSpreadsheetForPlan(plan.name)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold hover:bg-indigo-50 cursor-pointer"
                          >
                            <Table className="w-3.5 h-3.5" />
                            スプレッドシートで詳細数値を編集
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : planState.dataGB === null ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-4">
          <div className="text-sm font-extrabold text-slate-900">
            まずは月間データ容量を選択してください
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            下の容量ボタンまたは上の想定ケースを選ぶか、「条件ヒアリング」画面からお客様のご利用状況を入力するとプラン詳細を比較できます。
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {[1, 3, 5, 15, 20, 30, 50, 100].map((gb) => (
              <button
                key={gb}
                type="button"
                onClick={() => setPlanState((p) => ({ ...p, dataGB: gb }))}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 text-xs font-extrabold text-slate-800 cursor-pointer"
              >
                {gb >= 100 ? '無制限' : `${gb}GB`}
              </button>
            ))}
          </div>
          {onGoToHearing && (
            <div>
              <button
                type="button"
                onClick={onGoToHearing}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                条件ヒアリング画面へ戻る
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-600">
          条件に合致するプランがありません。除外キャリアや容量条件を変更してください。
        </div>
      )}
    </div>
  );
}
