import React, { useState } from 'react';
import {
  Sparkles,
  TrendingDown,
  CheckCircle2,
  ChevronUp,
  ChevronDown,
  Info,
  Coins,
  Filter,
  Wifi,
  UserCheck,
  Home,
  Store,
  MessageCircle,
  Globe,
  Tv,
  RotateCcw,
  FileText
} from 'lucide-react';
import { ALL_CARRIER_KEYS, CARRIER_STYLES, PRESETS } from '../data/carriers.js';

const AGE_OPTIONS = [
  { id: 'adult', label: '23〜59歳（一般）' },
  { id: 'u22', label: '19〜22歳（U22）' },
  { id: 'u18', label: '16〜18歳（U18）' },
  { id: 'u15', label: '13〜15歳（U15）' },
  { id: 'u12', label: '12歳以下（U12）' },
  { id: 'senior60', label: '60〜64歳' },
  { id: 'senior65', label: '65歳以上' }
];

const CALL_OPTIONS = [
  { id: 'none', label: 'ほぼしない' },
  { id: 'short', label: '5分 / 10分定額' },
  { id: 'unlimited', label: '24時間かけ放題' }
];

const DATA_QUICK_OPTIONS = [1, 3, 5, 15, 20, 30, 50, 100];

const NEED_OPTIONS = [
  { key: 'singleFriendly', label: 'セット割不要（単身）', icon: UserCheck },
  { key: 'storeSupport', label: 'ショップ対面対応', icon: Store },
  { key: 'lineFree', label: 'LINEギガフリー', icon: MessageCircle },
  { key: 'overseas', label: '海外ローミング無料', icon: Globe },
  { key: 'dazn', label: 'DAZN見放題', icon: Tv },
  { key: 'unext', label: 'U-NEXT見放題', icon: Tv }
];

const CARRIER_GROUP_PRESETS = [
  { id: 'all', label: '全キャリア', carriers: ALL_CARRIER_KEYS },
  { id: 'big3', label: '3大キャリアのみ', carriers: ['docomo', 'au', 'softbank'] },
  { id: 'big4', label: '4大キャリアのみ', carriers: ['docomo', 'au', 'softbank', 'rakuten'] },
  { id: 'sub', label: 'サブブランドのみ', carriers: ['uq', 'ymobile'] },
  { id: 'online', label: 'オンライン専用のみ', carriers: ['ahamo', 'povo', 'linemo'] },
  {
    id: 'budget',
    label: 'オンライン・サブ・楽天',
    carriers: ['ahamo', 'uq', 'povo', 'ymobile', 'linemo', 'rakuten']
  }
];

export function PlansTab({
  planState,
  setPlanState,
  evaluatedPlans,
  rawEvaluatedCount,
  selectedPlanId,
  setSelectedPlanId,
  includeLimitedDiscount,
  setIncludeLimitedDiscount,
  onResetPlanConditions,
  onOpenProposalMemo,
  showToast
}) {
  const [showHearing, setShowHearing] = useState(true);
  const [showPresets, setShowPresets] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showCustomSlider, setShowCustomSlider] = useState(false);
  const [filterSingleOnly, setFilterSingleOnly] = useState(false);
  const [filterStoreOnly, setFilterStoreOnly] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');
  const [expandedPlanId, setExpandedPlanId] = useState(null);

  const toggleNeed = (key) => {
    setPlanState((prev) => ({
      ...prev,
      needs: { ...prev.needs, [key]: !prev.needs[key] }
    }));
  };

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

  const applyCarrierGroup = (preset) => {
    const excluded = ALL_CARRIER_KEYS.filter((k) => !preset.carriers.includes(k));
    setPlanState((prev) => ({ ...prev, excludedCarriers: excluded }));
    showToast(`対象キャリアを「${preset.label}」に絞り込みました`);
  };

  const activeCarriers = ALL_CARRIER_KEYS.filter(
    (k) => !planState.excludedCarriers.includes(k)
  );

  const isGroupActive = (preset) =>
    preset.carriers.length === activeCarriers.length &&
    preset.carriers.every((c) => activeCarriers.includes(c));

  const applyPlanPreset = (preset) => {
    setPlanState((prev) => ({
      ...prev,
      ...preset.state,
      excludedCarriers: [],
      zouryoMode: prev.zouryoMode || 'auto'
    }));
    setShowPresets(false);
    showToast(`プラン想定「${preset.label}」を反映しました`);
  };

  const numericCurrentBill = Number(planState.currentBill) || 0;

  const hasAnyPlanInput = Boolean(
    planState.dataGB !== null ||
      planState.ageGroup ||
      planState.callType ||
      planState.broadband !== 'none' ||
      planState.denki !== 'none' ||
      planState.familyCarrier !== 'none' ||
      planState.card !== 'none' ||
      planState.upgradeFrom !== 'none' ||
      planState.sbOuchiSumahoWari ||
      planState.docomoYears !== 'none' ||
      numericCurrentBill > 0 ||
      planState.monthlySpend > 0 ||
      planState.excludedCarriers.length > 0 ||
      Object.values(planState.needs).some(Boolean)
  );

  const activeAdvancedCount =
    (planState.upgradeFrom !== 'none' ? 1 : 0) +
    (planState.sbOuchiSumahoWari ? 1 : 0) +
    (planState.docomoYears !== 'none' ? 1 : 0) +
    (planState.monthlySpend > 0 ? 1 : 0) +
    (planState.zouryoMode !== 'auto' ? 1 : 0) +
    Object.values(planState.needs).filter(Boolean).length;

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
  const annualSavings =
    bestPlan && numericCurrentBill > 0
      ? Math.max(0, (numericCurrentBill - bestPlan.activePayment) * 12)
      : 0;

  return (
    <div className="space-y-5">
      {/* 1. 通信プラン条件ヒアリング */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Wifi className="w-4 h-4 text-indigo-600" />
              通信プラン条件ヒアリング
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              データ容量を選ぶだけで9キャリアの最適プランを算出します（その他の項目は任意）
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPresets((v) => !v)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                showPresets
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              想定ケース
              {showPresets ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {hasAnyPlanInput && (
              <button
                type="button"
                onClick={onResetPlanConditions}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-600 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                クリア
              </button>
            )}

            {planState.dataGB !== null && (
              <button
                type="button"
                onClick={() => setShowHearing((v) => !v)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
              >
                {showHearing ? '条件を折りたたむ' : '条件を編集'}
                {showHearing ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </div>

        {/* 想定ケース（折りたたみ） */}
        {showPresets && (
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5 space-y-2.5">
            <div className="text-xs font-extrabold text-slate-700">
              想定ケースを1タップで入力
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => applyPlanPreset(pr)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-300 text-xs font-bold text-slate-800 cursor-pointer transition"
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {showHearing && (
          <div className="space-y-5 pt-1">
            {/* 月間データ容量 */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <span>月間データ容量</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                    必須
                  </span>
                </label>
                <span className="text-xs sm:text-sm font-black tabular-nums text-indigo-700">
                  {planState.dataGB === null
                    ? '未選択'
                    : planState.dataGB >= 100
                    ? '無制限目安'
                    : `月 ${planState.dataGB} GB`}
                </span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {DATA_QUICK_OPTIONS.map((gb) => {
                  const active = planState.dataGB === gb;
                  return (
                    <button
                      key={gb}
                      type="button"
                      onClick={() =>
                        setPlanState((p) => ({ ...p, dataGB: active ? null : gb }))
                      }
                      className={`py-2 px-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                      }`}
                    >
                      {gb >= 100 ? '無制限' : `${gb}GB`}
                    </button>
                  );
                })}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowCustomSlider((v) => !v)}
                  className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1 cursor-pointer"
                >
                  {showCustomSlider ? '細かいGB指定を閉じる' : '細かいGB数（1〜120GB）を指定'}
                  {showCustomSlider ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {showCustomSlider && (
                  <div className="mt-2 flex items-center gap-3 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
                    <input
                      type="range"
                      min={1}
                      max={120}
                      value={planState.dataGB ?? 20}
                      onChange={(e) =>
                        setPlanState((p) => ({ ...p, dataGB: Number(e.target.value) }))
                      }
                      className="flex-1 accent-indigo-600 cursor-pointer"
                    />
                    <span className="text-xs font-extrabold text-slate-800 tabular-nums w-16 text-right">
                      {planState.dataGB !== null ? `${planState.dataGB}GB` : '未選択'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 年齢区分・通話・現在月額 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-slate-100">
              <div className="lg:col-span-7 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                    年齢区分（学割・親子割・シニア割）
                  </label>
                  {planState.ageGroup && (
                    <button
                      type="button"
                      onClick={() => setPlanState((p) => ({ ...p, ageGroup: '' }))}
                      className="text-[11px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      解除
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {AGE_OPTIONS.map((item) => {
                    const active = planState.ageGroup === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setPlanState((p) => ({
                            ...p,
                            ageGroup: active ? '' : item.id
                          }))
                        }
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border text-left transition cursor-pointer ${
                          active
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-800 block">
                    国内通話スタイル
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {CALL_OPTIONS.map((ct) => {
                      const active = planState.callType === ct.id;
                      return (
                        <button
                          key={ct.id}
                          type="button"
                          onClick={() =>
                            setPlanState((p) => ({ ...p, callType: active ? '' : ct.id }))
                          }
                          className={`py-1.5 px-1.5 rounded-xl text-[11px] font-bold border text-center transition cursor-pointer ${
                            active
                              ? 'bg-indigo-50 border-indigo-600 text-indigo-900'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {ct.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-800 block">
                    現在の月額通信費（差額試算用・任意）
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step={500}
                      min={0}
                      placeholder="例: 8500"
                      value={planState.currentBill}
                      onChange={(e) =>
                        setPlanState((p) => ({
                          ...p,
                          currentBill: e.target.value === '' ? '' : Math.max(0, Number(e.target.value))
                        }))
                      }
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold tabular-nums placeholder:font-normal placeholder:text-slate-400"
                    />
                    <span className="text-xs font-bold text-slate-500 shrink-0">円/月</span>
                  </div>
                </div>
              </div>
            </div>

            {/* セット割（自宅ネット・家族・カード・でんき） */}
            <div className="pt-4 border-t border-slate-100 space-y-3 text-xs">
              <div className="font-extrabold text-slate-800 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-indigo-600" />
                セット割・お支払い条件（任意）
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">自宅のネット</label>
                  <select
                    value={planState.broadband}
                    onChange={(e) => setPlanState((p) => ({ ...p, broadband: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    <option value="none">未選択 / 他社</option>
                    <option value="docomo">ドコモ光 / home 5G</option>
                    <option value="au">auひかり / WiMAX / ホームルーター</option>
                    <option value="au_nifty">@nifty光 / BIGLOBE光 / So-net光（au/UQ割）</option>
                    <option value="au_catv">ケーブルテレビ / J:COM等（au/UQ割）</option>
                    <option value="au_power">電力系光（eo / コミュファ / BBIQ等・au/UQ割）</option>
                    <option value="softbank">SoftBank光 / Air / NURO光</option>
                    <option value="rakuten">楽天ひかり / Turbo</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-600 block mb-1">ご家族のキャリア</label>
                  <select
                    value={planState.familyCarrier}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPlanState((p) => ({
                        ...p,
                        familyCarrier: val,
                        familyCount: val === 'none' ? 1 : Math.max(2, p.familyCount)
                      }));
                    }}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    <option value="none">未選択 / 単身</option>
                    <option value="docomo">ドコモ家族</option>
                    <option value="au">au / UQ 家族</option>
                    <option value="softbank">SoftBank / Y! 家族</option>
                    <option value="rakuten">楽天モバイル 家族</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-600 block mb-1">お支払いカード</label>
                  <select
                    value={planState.card}
                    onChange={(e) => setPlanState((p) => ({ ...p, card: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    <option value="none">未選択</option>
                    <option value="dcard">dカード（通常）</option>
                    <option value="dcard_gold">dカード GOLD / PLATINUM</option>
                    <option value="aupay">au PAY カード</option>
                    <option value="aupay_gold">au PAY ゴールド</option>
                    <option value="paypay">PayPayカード</option>
                    <option value="paypay_gold">PayPayゴールド</option>
                    <option value="rakuten">楽天カード</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-600 block mb-1">でんき契約</label>
                  <select
                    value={planState.denki}
                    onChange={(e) => setPlanState((p) => ({ ...p, denki: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    <option value="none">未選択</option>
                    <option value="docomo">ドコモでんき</option>
                    <option value="au">auでんき</option>
                    <option value="softbank">おうちでんき（SB/Y!）</option>
                  </select>
                </div>
              </div>

              {(planState.broadband === 'au' ||
                planState.broadband === 'au_nifty' ||
                planState.broadband === 'au_catv' ||
                planState.broadband === 'au_power') && (
                <div className="bg-orange-50/80 border border-orange-200 px-3.5 py-2 rounded-xl text-[11px] text-orange-900 leading-relaxed">
                  <strong className="font-extrabold">auスマートバリュー / UQ自宅セット割 対象：</strong>
                  {planState.broadband === 'au_nifty' &&
                    '@nifty光・BIGLOBE光・So-net光などの提携光コラボは「ネット＋光電話」のセット契約で割引対象になります。'}
                  {planState.broadband === 'au_catv' &&
                    'J:COMなどの提携ケーブルテレビは「ネット＋電話」または「ネット＋テレビ」等のセット契約で割引対象になります（提携局・コース要確認）。'}
                  {planState.broadband === 'au_power' &&
                    'eo光・コミュファ光・メガ・エッグ・ピカラ光・BBIQ等の電力系光は、原則「ネット＋電話」のセット契約で割引対象になります。'}
                  {planState.broadband === 'au' &&
                    'auひかりは「ネット＋電話」契約が条件です（WiMAX +5G・auホームルーター 5Gは対象プラン契約のみで適用可）。'}
                </div>
              )}

              {planState.familyCarrier !== 'none' && (
                <div className="flex items-center justify-between bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-700">家族の合計回線数</span>
                  <div className="flex gap-1.5">
                    {[2, 3].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setPlanState((p) => ({ ...p, familyCount: cnt }))}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          planState.familyCount === cnt
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white border border-slate-300 text-slate-700'
                        }`}
                      >
                        {cnt === 2 ? '2回線' : '3回線以上'}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 詳細条件・ポイ活・増量OP（折りたたみ） */}
            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="w-full flex items-center justify-between py-1 text-xs font-bold text-slate-600 hover:text-indigo-700 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span>詳細条件・サービス制約・増量OP・ポイ活決済額を設定</span>
                  {activeAdvancedCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-extrabold">
                      {activeAdvancedCount}件設定中
                    </span>
                  )}
                </span>
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAdvanced && (
                <div className="mt-4 space-y-4 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">番号移行（アップグレード割）</label>
                      <select
                        value={planState.upgradeFrom}
                        onChange={(e) => setPlanState((p) => ({ ...p, upgradeFrom: e.target.value }))}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="none">なし（通常新規 / MNP）</option>
                        <option value="uq_to_au">UQ ➔ au移行 (-2,640円×12M)</option>
                        <option value="ym_to_sb">Y!mobile ➔ SB移行</option>
                        <option value="linemo_to_sb">LINEMO ➔ SB移行</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        UQ / Y!mobile データ増量OP判定
                      </label>
                      <div className="flex gap-1">
                        {[
                          { id: 'auto', label: '不足時自動' },
                          { id: 'always', label: '常に付ける' },
                          { id: 'off', label: '付けない' }
                        ].map((zm) => (
                          <button
                            key={zm.id}
                            type="button"
                            onClick={() => setPlanState((p) => ({ ...p, zouryoMode: zm.id }))}
                            className={`flex-1 py-2 px-1.5 rounded-xl font-bold border cursor-pointer ${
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
                        ポイ活試算用 月間カード決済額
                      </label>
                      <div className="flex items-center gap-2 pt-1">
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
                        <span className="font-extrabold text-slate-900 tabular-nums w-16 text-right">
                          {(planState.monthlySpend / 10000).toFixed(0)}万円
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-1.5 font-bold text-rose-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={planState.sbOuchiSumahoWari}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setPlanState((p) => ({
                            ...p,
                            sbOuchiSumahoWari: checked,
                            broadband: checked ? 'softbank' : p.broadband
                          }));
                        }}
                        className="rounded text-rose-600 cursor-pointer"
                      />
                      <span>SB「おうちスマホ割」新規適用 (-2,860円×1年)</span>
                    </label>

                    <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={planState.docomoYears === '20plus'}
                        onChange={(e) =>
                          setPlanState((p) => ({
                            ...p,
                            docomoYears: e.target.checked ? '20plus' : 'none'
                          }))
                        }
                        className="rounded text-indigo-600 cursor-pointer"
                      />
                      <span>ドコモ利用20年以上 (-220円)</span>
                    </label>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1.5">ご希望サービス・制約</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
                      {NEED_OPTIONS.map((item) => {
                        const Icon = item.icon;
                        const active = Boolean(planState.needs[item.key]);
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => toggleNeed(item.key)}
                            className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border font-bold text-left cursor-pointer transition ${
                              active
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 2. キャリア一括絞り込み＆期間限定割バー */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-extrabold text-slate-800">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <span>対象キャリア絞り込み</span>
            <span className="text-[11px] font-bold text-slate-400">
              （{activeCarriers.length} / {ALL_CARRIER_KEYS.length}社）
            </span>
          </div>

          <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeLimitedDiscount}
              onChange={(e) => setIncludeLimitedDiscount(e.target.checked)}
              className="rounded text-indigo-600 cursor-pointer"
            />
            <span>期間限定割（1年間割・U22・60歳以上割・増量無料）を反映</span>
          </label>
        </div>

        {/* 一括グループ選択ボタン */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CARRIER_GROUP_PRESETS.map((preset) => {
            const active = isGroupActive(preset);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyCarrierGroup(preset)}
                className={`px-3 py-1.5 rounded-xl font-extrabold border transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50 hover:border-indigo-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* 個別キャリア微調整チップ */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 mr-1">個別切替:</span>
          {ALL_CARRIER_KEYS.map((cKey) => {
            const excluded = planState.excludedCarriers.includes(cKey);
            const style = CARRIER_STYLES[cKey];
            return (
              <button
                key={cKey}
                type="button"
                onClick={() => toggleExcludedCarrier(cKey)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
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
      </section>

      {/* 3. 診断結果エリア */}
      {bestPlan ? (
        <>
          {/* 選択中または#1 プラン詳細ヒーローカード */}
          <section className="bg-white rounded-2xl border-2 border-indigo-200 p-5 shadow-xs space-y-4">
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
                <h3 className="text-xl font-black text-slate-900">{bestPlan.name}</h3>
                <p className="text-xs text-slate-500">
                  容量: {bestPlan.dataLabel} ／ 通話: {bestPlan.callNote}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right tabular-nums">
                  <div className="text-xs text-slate-500 font-bold">毎月お支払額 (ポイント前)</div>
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
                  type="button"
                  onClick={() => {
                    setSelectedPlanId(bestPlan.id);
                    onOpenProposalMemo();
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <FileText className="w-3.5 h-3.5" />
                  提案メモを作成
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
                  現在のスマホ代（月{numericCurrentBill.toLocaleString()}円）から乗り換えると…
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

          {/* 全評価プラン比較一覧 */}
          <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  全候補プラン比較一覧（{displayPlans.length}件 / 全{rawEvaluatedCount}件）
                </h3>
                <button
                  type="button"
                  onClick={() => setFilterSingleOnly((v) => !v)}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                    filterSingleOnly
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  単身向けのみ
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStoreOnly((v) => !v)}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                    filterStoreOnly
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  店舗対応のみ
                </button>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                {[
                  { id: 'recommended', label: 'おすすめ順' },
                  { id: 'effective', label: '実質安い順' },
                  { id: 'payment', label: '支払額順' }
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSortBy(s.id)}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                      sortBy === s.id
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {displayPlans.map((plan, idx) => {
                const isExpanded = expandedPlanId === plan.id;
                const isSelected = bestPlan.id === plan.id;
                return (
                  <div key={plan.id} className="py-3 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${plan.carrierStyle.badgeBg}`}
                            >
                              {plan.carrierStyle.name}
                            </span>
                            <span className="text-[11px] font-extrabold text-indigo-700">
                              一致 {plan.activeMatchScore}%
                            </span>
                            {plan.limitedDiscounts.length > 0 && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                期間限定割あり
                              </span>
                            )}
                          </div>
                          <div className="font-extrabold text-sm text-slate-900 mt-0.5">
                            {plan.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {plan.dataLabel} ／ {plan.callNote}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="text-right tabular-nums">
                          <div className="text-base font-black text-slate-900">
                            {plan.activePayment.toLocaleString()}
                            <span className="text-xs font-bold ml-0.5">円/月</span>
                          </div>
                          {plan.perkValue > 0 && (
                            <div className="text-[11px] font-bold text-indigo-700">
                              実質 {plan.activeEffective.toLocaleString()}円
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPlanId(plan.id);
                              showToast(`「${plan.name}」を選択しました`);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-600 text-white'
                                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                            }`}
                          >
                            {isSelected ? '選択中✓' : '選択'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
                            aria-label="詳細を開閉"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="ml-8 bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs space-y-2">
                        <div className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums text-slate-700">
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
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : planState.dataGB === null ? (
        <section className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <Wifi className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="text-sm font-extrabold text-slate-900">
            月間データ容量を選ぶと、おすすめプランが表示されます
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            上のヒアリング欄からデータ容量（1GB〜無制限）または「想定ケース」を選択してください。キャリア一括ボタンで「3大キャリアのみ」「オンライン専用のみ」等への絞り込みも可能です。
          </p>
        </section>
      ) : (
        <section className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-600 space-y-2">
          <div className="font-bold text-slate-800">条件に合致するプランがありません</div>
          <div>対象キャリアの絞り込みやフィルタ条件を緩めてお試しください。</div>
        </section>
      )}
    </div>
  );
}
