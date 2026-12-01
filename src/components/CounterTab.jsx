import React, { useState } from 'react';
import {
  Wifi,
  Smartphone,
  UserCheck,
  Store,
  MessageCircle,
  Globe,
  Tv,
  Home,
  CheckCircle2,
  AlertTriangle,
  Copy,
  FileText,
  Scale,
  RotateCcw,
  Sparkles,
  Camera,
  Flame,
  ArrowRight,
  ArrowLeft,
  Award,
  Info,
  ChevronDown,
  ChevronUp,
  Check
} from 'lucide-react';
import {
  SALES_PERSONAS,
  MAKERS,
  TIER_INFO
} from '../data/carriers.js';
import {
  evaluateCarrierHandling,
  buildCustomerMemoText,
  getBenchmarkGrade
} from '../utils/deviceEngine.js';
import { DeviceVisual, CrossOsBenchmarkGrid } from './DeviceVisual.jsx';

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

export function CounterTab({
  step,
  setStep,
  // Plan states & handlers
  planState,
  setPlanState,
  evaluatedPlans,
  selectedPlan,
  setSelectedPlanId,
  // Device states & handlers
  deviceState,
  setDeviceState,
  scoredDevices,
  selectedDevice,
  setSelectedDeviceId,
  customImages,
  openImageModal,
  compareList,
  toggleCompareItem,
  // Proposal & Discount
  proposalSummary,
  includeLimitedDiscount,
  setIncludeLimitedDiscount,
  // Persona & Global
  activePersonaId,
  applyPersona,
  resetAllConditions,
  onNavigateTab,
  onOpenRubric,
  showToast
}) {
  const [showPersonas, setShowPersonas] = useState(false);
  const [showAdvancedPlan, setShowAdvancedPlan] = useState(false);
  const [showDevicePrefs, setShowDevicePrefs] = useState(false);
  const [showCustomSlider, setShowCustomSlider] = useState(false);
  const [step2View, setStep2View] = useState('plans'); // 'plans' | 'devices'
  const [showAllPlans, setShowAllPlans] = useState(false);
  const [showAllDevices, setShowAllDevices] = useState(false);
  const [expandedBenchId, setExpandedBenchId] = useState(null);
  const [showMemoPreview, setShowMemoPreview] = useState(false);

  const toggleNeed = (key) => {
    setPlanState((prev) => ({
      ...prev,
      needs: { ...prev.needs, [key]: !prev.needs[key] }
    }));
  };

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

  const numericCurrentBill = Number(planState.currentBill) || 0;

  const hasPlanCondition = planState.dataGB !== null;
  const hasDeviceCondition = Boolean(
    deviceState.gameMode ||
      deviceState.cameraMode ||
      deviceState.prioBattery ||
      deviceState.prioLight ||
      deviceState.prioCost ||
      deviceState.prioRom ||
      deviceState.prioSenior ||
      deviceState.prioFoldable ||
      deviceState.makers.length !== MAKERS.length
  );
  const hasAnyInput = Boolean(
    hasPlanCondition ||
      hasDeviceCondition ||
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
      Object.values(planState.needs).some(Boolean)
  );

  const activeAdvancedCount =
    (planState.upgradeFrom !== 'none' ? 1 : 0) +
    (planState.sbOuchiSumahoWari ? 1 : 0) +
    (planState.docomoYears !== 'none' ? 1 : 0) +
    Object.values(planState.needs).filter(Boolean).length;

  const activeDevicePrefCount =
    (deviceState.gameMode ? 1 : 0) +
    (deviceState.cameraMode ? 1 : 0) +
    [
      deviceState.prioBattery,
      deviceState.prioLight,
      deviceState.prioCost,
      deviceState.prioRom,
      deviceState.prioSenior,
      deviceState.prioFoldable
    ].filter(Boolean).length +
    (deviceState.makers.length !== MAKERS.length ? 1 : 0);

  const isSeniorAge = planState.ageGroup === 'senior60' || planState.ageGroup === 'senior65';

  const handleCopyMemo = async () => {
    const text = buildCustomerMemoText({
      plan: selectedPlan,
      device: selectedDevice,
      proposalSummary,
      currentBill: numericCurrentBill,
      includeLimitedDiscount
    });
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('fallback');
      }
      showToast('お客様提示用の提案メモをコピーしました');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('お客様提示用の提案メモをコピーしました');
    }
  };

  const memoText = buildCustomerMemoText({
    plan: selectedPlan,
    device: selectedDevice,
    proposalSummary,
    currentBill: numericCurrentBill,
    includeLimitedDiscount
  });

  const diffFirst7 =
    proposalSummary && numericCurrentBill > 0
      ? numericCurrentBill - proposalSummary.planMonth1to7
      : null;
  const is3MonthPlan = Boolean(includeLimitedDiscount && selectedPlan?.is3MonthLimited);
  const firstPeriodMonths = is3MonthPlan ? 3 : 7;
  const secondPeriodMonths = 12 - firstPeriodMonths;
  const year1TotalDiff =
    proposalSummary && numericCurrentBill > 0
      ? numericCurrentBill * 12 -
        (proposalSummary.planMonth1to7 * firstPeriodMonths +
          proposalSummary.planMonth8to12 * secondPeriodMonths)
      : null;

  const summaryChips = [];
  if (planState.dataGB !== null) {
    summaryChips.push(planState.dataGB >= 100 ? '無制限' : `月${planState.dataGB}GB`);
  }
  if (planState.ageGroup) {
    const foundAge = AGE_OPTIONS.find((a) => a.id === planState.ageGroup);
    if (foundAge) summaryChips.push(foundAge.label);
  }
  if (planState.callType) {
    const foundCall = CALL_OPTIONS.find((c) => c.id === planState.callType);
    if (foundCall) summaryChips.push(`通話: ${foundCall.label}`);
  }
  if (planState.broadband !== 'none') summaryChips.push(`光: ${planState.broadband.toUpperCase()}`);
  if (planState.familyCarrier !== 'none') {
    summaryChips.push(`家族${planState.familyCount >= 3 ? '3回線+' : '2回線'}`);
  }
  if (planState.card !== 'none') summaryChips.push('カード割あり');
  if (deviceState.gameMode) summaryChips.push('ゲーム条件あり');
  if (deviceState.cameraMode) summaryChips.push('カメラ条件あり');

  const handleGoStep2 = () => {
    if (!hasPlanCondition && hasDeviceCondition) {
      setStep2View('devices');
    } else {
      setStep2View('plans');
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoStep3 = () => {
    if (!selectedPlan) {
      showToast('先にデータ容量を入力し、通信プランを選択してください');
      return;
    }
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visiblePlans = showAllPlans ? evaluatedPlans : evaluatedPlans.slice(0, 6);
  const visibleDevices = showAllDevices ? scoredDevices.slice(0, 15) : scoredDevices.slice(0, 5);

  const steps = [
    { num: 1, title: '条件ヒアリング', sub: 'お客様のご利用状況' },
    {
      num: 2,
      title: 'プラン・機種を選ぶ',
      sub: evaluatedPlans.length > 0 ? `${evaluatedPlans.length}プラン候補` : '候補を比較'
    },
    { num: 3, title: 'ご提案サマリー', sub: 'お客様提示・メモ' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* トップステップナビゲーション */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 sm:p-2.5 shadow-xs">
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {steps.map((s) => {
            const isCurrent = step === s.num;
            const isDisabled = s.num === 3 && !selectedPlan;
            return (
              <button
                key={s.num}
                type="button"
                disabled={isDisabled}
                onClick={() => {
                  if (s.num === 2 && !hasPlanCondition && hasDeviceCondition) {
                    setStep2View('devices');
                  }
                  setStep(s.num);
                }}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition ${
                  isDisabled
                    ? 'opacity-45 cursor-not-allowed'
                    : isCurrent
                    ? 'bg-slate-900 text-white shadow-xs cursor-pointer'
                    : 'hover:bg-slate-100 text-slate-700 cursor-pointer'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-white text-slate-900'
                      : step > s.num
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold truncate">{s.title}</div>
                  <div
                    className={`text-[10px] truncate hidden sm:block ${
                      isCurrent ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {s.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================
          STEP 1: 条件ヒアリング（初期入力なし・すっきり1カラム）
         ========================================================= */}
      {step === 1 && (
        <div className="space-y-5">
          {/* 見出し & 想定ケース（折りたたみ） & リセット */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                お客様のご利用条件を入力
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                まずは月間データ容量を選ぶだけで最適なプラン候補を算出します。必要な項目だけ選択してください。
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPersonas((v) => !v)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  showPersonas
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                想定ケースから入力
                {showPersonas ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {hasAnyInput && (
                <button
                  type="button"
                  onClick={resetAllConditions}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-600 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  クリア
                </button>
              )}
            </div>
          </div>

          {/* 想定ケースドロワー（初期非表示） */}
          {showPersonas && (
            <section className="bg-white rounded-2xl border border-indigo-200 p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-indigo-900">
                  代表的な来店ケース（クリックで条件を一括セットして候補へ進みます）
                </span>
                <button
                  type="button"
                  onClick={() => setShowPersonas(false)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  閉じる
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {SALES_PERSONAS.map((persona) => {
                  const active = activePersonaId === persona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => {
                        setShowPersonas(false);
                        applyPersona(persona);
                      }}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'bg-indigo-50 border-indigo-500'
                          : 'bg-slate-50/60 border-slate-200 hover:border-indigo-300 hover:bg-white'
                      }`}
                    >
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                        {persona.badge}
                      </span>
                      <div className="font-extrabold text-xs text-slate-900 mt-1.5 leading-snug">
                        {persona.label}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 line-clamp-2">{persona.desc}</div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* カード1: 基本条件（データ容量・年齢・通話・現在月額） */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-6">
            {/* 月間データ容量 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-indigo-600" />
                  月間データ容量
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                    プラン診断に必要
                  </span>
                </label>
                <span className="text-sm font-black tabular-nums text-indigo-700">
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
                      className={`py-2.5 px-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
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
                  className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 flex items-center gap-1 cursor-pointer"
                >
                  {showCustomSlider ? '細かいGB指定を閉じる' : '細かいGB数（1〜120GB）をスライダーで指定'}
                  {showCustomSlider ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {showCustomSlider && (
                  <div className="mt-2.5 flex items-center gap-3 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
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

            <hr className="border-slate-100" />

            {/* 年齢区分 */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-indigo-600" />
                  利用者の年齢区分
                  <span className="text-[11px] font-normal text-slate-400">任意・学割/シニア割判定</span>
                </label>
                {planState.ageGroup && (
                  <button
                    type="button"
                    onClick={() => setPlanState((p) => ({ ...p, ageGroup: '' }))}
                    className="text-[11px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    選択解除
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                      className={`px-3 py-2 rounded-xl text-xs font-bold border text-left transition cursor-pointer ${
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

              {isSeniorAge && !deviceState.prioSenior && (
                <button
                  type="button"
                  onClick={() =>
                    setDeviceState((d) => ({
                      ...d,
                      prioSenior: true,
                      makers: d.makers.includes('シニアスマホ') ? d.makers : [...d.makers, 'シニアスマホ']
                    }))
                  }
                  className="mt-2 w-full py-2 px-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold hover:bg-emerald-100 cursor-pointer text-left flex items-center justify-between"
                >
                  <span>60歳以上が選択中です。シニアスマホ優先もONにしますか？</span>
                  <span className="underline shrink-0 ml-2">ONにする</span>
                </button>
              )}
            </div>

            <hr className="border-slate-100" />

            {/* 通話スタイル & 現在の月額 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-7 space-y-2">
                <label className="text-sm font-extrabold text-slate-900 block">
                  国内通話スタイル
                  <span className="text-[11px] font-normal text-slate-400 ml-2">任意</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {CALL_OPTIONS.map((ct) => {
                    const active = planState.callType === ct.id;
                    return (
                      <button
                        key={ct.id}
                        type="button"
                        onClick={() =>
                          setPlanState((p) => ({ ...p, callType: active ? '' : ct.id }))
                        }
                        className={`py-2.5 px-2 rounded-xl text-xs font-bold border text-center transition cursor-pointer ${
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

              <div className="md:col-span-5 space-y-2">
                <label className="text-sm font-extrabold text-slate-900 block">
                  現在の月額通信費
                  <span className="text-[11px] font-normal text-slate-400 ml-2">任意・差額計算用</span>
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold tabular-nums placeholder:font-normal placeholder:text-slate-400"
                  />
                  <span className="text-xs font-bold text-slate-500 shrink-0">円/月</span>
                </div>
              </div>
            </div>
          </section>

          {/* カード2: セット割（自宅ネット・家族・カード・でんき + 詳細折りたたみ） */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Home className="w-4 h-4 text-indigo-600" />
                セット割・お支払い条件
                <span className="text-[11px] font-normal text-slate-400">任意</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">自宅のインターネット</label>
                <select
                  value={planState.broadband}
                  onChange={(e) => setPlanState((p) => ({ ...p, broadband: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="none">未選択 / 他社回線</option>
                  <option value="docomo">ドコモ光 / home 5G</option>
                  <option value="au">auひかり / WiMAX等</option>
                  <option value="softbank">SoftBank光 / Air / NURO</option>
                  <option value="rakuten">楽天ひかり / Turbo</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">ご家族のキャリア</label>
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
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="none">未選択 / 単身</option>
                  <option value="docomo">ドコモ家族</option>
                  <option value="au">au / UQ 家族</option>
                  <option value="softbank">SoftBank / Y!mobile 家族</option>
                  <option value="rakuten">楽天モバイル 家族</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">お支払いカード</label>
                <select
                  value={planState.card}
                  onChange={(e) => setPlanState((p) => ({ ...p, card: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="none">未選択</option>
                  <option value="dcard">dカード（通常）</option>
                  <option value="dcard_gold">dカード GOLD / PLATINUM</option>
                  <option value="aupay">au PAY カード</option>
                  <option value="aupay_gold">au PAY ゴールドカード</option>
                  <option value="paypay">PayPayカード</option>
                  <option value="paypay_gold">PayPayカード ゴールド</option>
                  <option value="rakuten">楽天カード</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">でんき契約</label>
                <select
                  value={planState.denki}
                  onChange={(e) => setPlanState((p) => ({ ...p, denki: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                >
                  <option value="none">未選択</option>
                  <option value="docomo">ドコモでんき</option>
                  <option value="au">auでんき</option>
                  <option value="softbank">おうちでんき（SB / Y!）</option>
                </select>
              </div>
            </div>

            {planState.familyCarrier !== 'none' && (
              <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 text-xs">
                <span className="font-bold text-slate-700">家族の合計回線数</span>
                <div className="flex gap-2">
                  {[2, 3].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setPlanState((p) => ({ ...p, familyCount: cnt }))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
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

            {/* 詳細割引・こだわり条件（折りたたみ） */}
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAdvancedPlan((v) => !v)}
                className="w-full flex items-center justify-between py-1 text-xs font-bold text-slate-600 hover:text-indigo-700 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span>詳細割引・ご希望サービスを追加する（番号移行・対面対応・エンタメ等）</span>
                  {activeAdvancedCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-extrabold">
                      {activeAdvancedCount}件選択中
                    </span>
                  )}
                </span>
                {showAdvancedPlan ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAdvancedPlan && (
                <div className="mt-4 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1.5">番号移行（アップグレード割）</label>
                      <select
                        value={planState.upgradeFrom}
                        onChange={(e) => setPlanState((p) => ({ ...p, upgradeFrom: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="none">なし（通常新規 / MNP）</option>
                        <option value="uq_to_au">UQ ➔ au移行 (-2,640円×12M)</option>
                        <option value="ym_to_sb">Y!mobile ➔ SB移行</option>
                        <option value="linemo_to_sb">LINEMO ➔ SB移行</option>
                      </select>
                    </div>
                    <div className="flex flex-col justify-end gap-2">
                      <label className="flex items-center gap-2 font-bold text-rose-800 cursor-pointer">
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
                      <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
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
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-2">ご希望サービス・制約</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {NEED_OPTIONS.map((item) => {
                        const Icon = item.icon;
                        const active = Boolean(planState.needs[item.key]);
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => toggleNeed(item.key)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl border font-bold text-left cursor-pointer transition ${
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
          </section>

          {/* カード3: 端末のご希望条件（任意・折りたたみ可能でスッキリ） */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
            <button
              type="button"
              onClick={() => setShowDevicePrefs((v) => !v)}
              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <Smartphone className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-extrabold text-slate-900">
                  端末のご希望条件を設定する
                </span>
                <span className="text-[11px] font-normal text-slate-400">任意・ゲーム/カメラ/メーカー</span>
                {activeDevicePrefCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-extrabold">
                    {activeDevicePrefCount}件選択中
                  </span>
                )}
              </div>
              {showDevicePrefs ? (
                <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </button>

            {showDevicePrefs && (
              <div className="mt-5 pt-5 border-t border-slate-100 space-y-5 text-xs">
                {/* ゲーム用途 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700 flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-amber-600" />
                      ゲーム・動作快適度
                    </label>
                    {deviceState.gameMode && (
                      <button
                        type="button"
                        onClick={() => setDeviceState((d) => ({ ...d, gameMode: '' }))}
                        className="text-[11px] text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
                      >
                        選択解除
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'none', label: 'ほぼしない', sub: 'SNS・LINE中心' },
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

                {/* カメラ希望 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700 flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-indigo-600" />
                      カメラ・ズーム希望
                    </label>
                    {deviceState.cameraMode && (
                      <button
                        type="button"
                        onClick={() => setDeviceState((d) => ({ ...d, cameraMode: '' }))}
                        className="text-[11px] text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
                      >
                        選択解除
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'basic', label: '日常メモ程度' },
                      { id: 'good', label: '夜景・人物綺麗に' },
                      { id: 'telephoto', label: '専用光学望遠重視' }
                    ].map((c) => {
                      const active = deviceState.cameraMode === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            setDeviceState((d) => ({ ...d, cameraMode: active ? '' : c.id }))
                          }
                          className={`py-2 px-2.5 rounded-xl border font-bold text-center transition cursor-pointer ${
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

                {/* 重視ポイント */}
                <div className="space-y-2">
                  <label className="font-bold text-slate-700 block">重視ポイント</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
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

                {/* メーカー絞り込み */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-700">対象メーカー</span>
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
                          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-[11px] font-bold text-slate-700 cursor-pointer"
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
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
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
              </div>
            )}
          </section>

          {/* 画面下部アクションバー */}
          <div className="sticky bottom-3 z-20 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {summaryChips.length > 0 ? (
                summaryChips.map((chip, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
                  >
                    {chip}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">
                  データ容量やご希望条件を選択すると、おすすめ候補を算出します
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={!hasPlanCondition && !hasDeviceCondition}
              onClick={handleGoStep2}
              className={`px-5 py-2.5 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 shrink-0 transition ${
                hasPlanCondition || hasDeviceCondition
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>
                {hasPlanCondition
                  ? `おすすめ候補を見る（${evaluatedPlans.length}プラン）`
                  : 'おすすめ機種を見る'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          STEP 2: プラン・機種を選ぶ（1画面1フォーカス）
         ========================================================= */}
      {step === 2 && (
        <div className="space-y-5">
          {/* 選択中ペアのミニバー */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-slate-600 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                条件を直す
              </button>
              <div className="flex flex-wrap items-center gap-2 text-slate-700">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-900 font-bold">
                  プラン: {selectedPlan ? selectedPlan.name : '未選択'}
                </span>
                <span className="text-slate-400 font-bold">×</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-bold">
                  機種: {selectedDevice ? selectedDevice.name : '未選択'}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!selectedPlan}
              onClick={handleGoStep3}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shrink-0 transition ${
                selectedPlan
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>ご提案サマリーへ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 通信プラン候補 / おすすめ機種 切替タブ */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setStep2View('plans')}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                  step2View === 'plans'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Wifi className="w-4 h-4" />
                通信プラン候補（{evaluatedPlans.length}）
              </button>
              <button
                type="button"
                onClick={() => setStep2View('devices')}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                  step2View === 'devices'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                おすすめ機種（{scoredDevices.length}）
              </button>
            </div>

            {step2View === 'plans' ? (
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeLimitedDiscount}
                    onChange={(e) => setIncludeLimitedDiscount(e.target.checked)}
                    className="rounded text-indigo-600 cursor-pointer"
                  />
                  <span>期間限定割を反映</span>
                </label>
                {evaluatedPlans.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('plans')}
                    className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    詳細内訳を見る
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                  <input
                    type="checkbox"
                    checked={deviceState.syncCarrierWithPlan}
                    onChange={(e) =>
                      setDeviceState((d) => ({ ...d, syncCarrierWithPlan: e.target.checked }))
                    }
                    className="rounded text-indigo-600 cursor-pointer"
                  />
                  <span>選択キャリア取扱優先</span>
                </label>
                <button
                  type="button"
                  onClick={onOpenRubric}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-indigo-600" />
                  評価基準
                </button>
              </div>
            )}
          </div>

          {/* 2-A. 通信プラン候補ビュー */}
          {step2View === 'plans' && (
            <div className="space-y-3">
              {evaluatedPlans.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
                  <div className="text-sm font-extrabold text-slate-800">
                    月間データ容量が未選択のため、プラン候補を表示できません
                  </div>
                  <p className="text-xs text-slate-500">
                    下のボタンからデータ容量を選ぶと、すぐにおすすめプランが表示されます。
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {DATA_QUICK_OPTIONS.map((gb) => (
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
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {visiblePlans.map((plan, idx) => {
                      const isSelected = selectedPlan?.id === plan.id;
                      const firstPrice = includeLimitedDiscount
                        ? plan.firstYearPayment
                        : plan.monthlyPayment;
                      const periodTag =
                        includeLimitedDiscount && plan.is3MonthLimited
                          ? '1〜3カ月目'
                          : includeLimitedDiscount && plan.totalLimitedDiscount > 0
                          ? '初回期間'
                          : '月額';
                      return (
                        <div
                          key={plan.id}
                          onClick={() => setSelectedPlanId(plan.id)}
                          className={`bg-white rounded-2xl border p-4 transition cursor-pointer flex flex-col justify-between gap-3 ${
                            isSelected
                              ? 'border-indigo-600 ring-2 ring-indigo-500/20 bg-indigo-50/20'
                              : 'border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-black ${
                                    idx === 0
                                      ? 'bg-indigo-600 text-white'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  #{idx + 1}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${plan.carrierStyle.badgeBg}`}
                                >
                                  {plan.carrierStyle.name}
                                </span>
                              </div>
                              <span className="text-xs font-extrabold text-indigo-700 tabular-nums">
                                一致 {includeLimitedDiscount ? plan.firstYearMatchScore : plan.matchScore}%
                              </span>
                            </div>

                            <div>
                              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                                {plan.name}
                              </h3>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {plan.dataLabel} ・ {plan.callNote}
                              </div>
                            </div>

                            {plan.reasons[0] && (
                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {plan.reasons[0]}
                              </p>
                            )}
                          </div>

                          <div className="flex items-end justify-between pt-3 border-t border-slate-100 tabular-nums">
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 block">
                                {periodTag}
                              </span>
                              <span className="text-xl font-black text-slate-900">
                                {firstPrice.toLocaleString()}
                                <span className="text-xs font-bold ml-0.5">円/月</span>
                              </span>
                              {firstPrice !== plan.monthlyPayment && (
                                <span className="text-[11px] text-slate-500 ml-2">
                                  通常 {plan.monthlyPayment.toLocaleString()}円
                                </span>
                              )}
                            </div>

                            <span
                              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                                isSelected
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {isSelected ? '選択中 ✓' : '選択'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {evaluatedPlans.length > 6 && (
                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAllPlans((v) => !v)}
                        className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        {showAllPlans
                          ? '上位6件に戻す'
                          : `ほかの候補も見る（残り${evaluatedPlans.length - 6}件）`}
                      </button>
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStep2View('devices');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>次に、おすすめ機種を選ぶ</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* 2-B. おすすめ機種ビュー */}
          {step2View === 'devices' && (
            <div className="space-y-3">
              {visibleDevices.map((d, idx) => {
                const isSelected = selectedDevice?.id === d.id;
                const tierMeta = TIER_INFO[d.tier] || TIER_INFO.Middle;
                const grade = getBenchmarkGrade(d);
                const compat = selectedPlan
                  ? evaluateCarrierHandling(d, [selectedPlan.carrierKey])
                  : d.carrierStatus;
                const inCompare = compareList.includes(d.id);
                const isBenchOpen = expandedBenchId === d.id;

                return (
                  <div
                    key={d.id}
                    onClick={() => setSelectedDeviceId(d.id)}
                    className={`bg-white rounded-2xl border p-4 transition cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 ring-2 ring-indigo-500/20 bg-indigo-50/20'
                        : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* 端末画像 */}
                      <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-2 shrink-0">
                        <div className="relative bg-slate-50 rounded-xl p-2 border border-slate-200">
                          <span
                            className={`absolute -top-2 -left-2 px-2 py-0.5 rounded-full text-[10px] font-black ${
                              idx === 0
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-800 text-white'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <DeviceVisual
                            device={d}
                            customImage={customImages[d.id]}
                            sizeClass="w-16 h-20 sm:w-20 sm:h-24"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openImageModal(d.id);
                          }}
                          className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 cursor-pointer"
                        >
                          画像差替
                        </button>
                      </div>

                      {/* 端末情報（要点のみスッキリ表示） */}
                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                                  d.os === 'iOS'
                                    ? 'bg-slate-800 text-white'
                                    : 'bg-emerald-700 text-white'
                                }`}
                              >
                                {d.os}
                              </span>
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${tierMeta.badgeClass}`}>
                                {tierMeta.label}
                              </span>
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${grade.badgeClass}`}>
                                性能 {grade.grade}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  compat.status === 'direct'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : compat.isCompatible
                                    ? 'bg-sky-50 text-sky-700'
                                    : 'bg-amber-50 text-amber-800'
                                }`}
                              >
                                {compat.status === 'direct'
                                  ? '窓口取扱〇'
                                  : compat.isCompatible
                                  ? '互換利用〇'
                                  : 'SIMフリー持込'}
                              </span>
                            </div>
                            <h3 className="text-base font-extrabold text-slate-900 mt-1">
                              {d.name}
                            </h3>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {d.weight}g ・ {d.refreshRate}Hz ・ {d.hasTelephoto ? `光学${d.telephotoZoom}倍望遠` : '望遠レンズなし'} ・ 一致 {d.matchPercent}%
                            </div>
                          </div>

                          <div className="text-right tabular-nums shrink-0">
                            <div className="text-[10px] font-bold text-slate-400">SIMフリー参考</div>
                            <div className="text-base font-black text-slate-900">
                              {d.price.toLocaleString()}
                              <span className="text-xs font-bold">円〜</span>
                            </div>
                          </div>
                        </div>

                        {/* 主要理由・注意 */}
                        {(d.reasons.length > 0 || d.warnings.length > 0) && (
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                            {d.reasons.slice(0, 2).map((r, i) => (
                              <span key={i} className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                {r}
                              </span>
                            ))}
                            {d.warnings.slice(0, 1).map((w, i) => (
                              <span key={i} className="inline-flex items-center gap-1 text-amber-800 font-medium">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                {w}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* アクション行 */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedBenchId(isBenchOpen ? null : d.id);
                            }}
                            className="text-xs font-bold text-slate-500 hover:text-indigo-600 flex items-center gap-1 cursor-pointer"
                          >
                            <span>性能ベンチマーク詳細</span>
                            {isBenchOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompareItem(d.id);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                                inCompare
                                  ? 'bg-slate-800 text-white border-slate-800'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              {inCompare ? '比較中 ✓' : '＋比較'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDeviceId(d.id);
                              }}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                              }`}
                            >
                              {isSelected ? '選択中 ✓' : 'この機種を選ぶ'}
                            </button>
                          </div>
                        </div>

                        {isBenchOpen && (
                          <div className="pt-2" onClick={(e) => e.stopPropagation()}>
                            <CrossOsBenchmarkGrid device={d} compact />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {scoredDevices.length > 5 && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAllDevices((v) => !v)}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    {showAllDevices ? '上位5機種に戻す' : 'さらに表示（最大15機種）'}
                  </button>
                </div>
              )}

              {compareList.length > 0 && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('compare')}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    比較表を見る（{compareList.length}機種）
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          STEP 3: ご提案サマリー（お客様提示・メモ作成）
         ========================================================= */}
      {step === 3 && (
        <div className="space-y-5">
          {selectedPlan && selectedDevice && proposalSummary ? (
            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-6">
              {/* ヘッダー：組み合わせ */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <div className="text-xs font-bold text-indigo-600">お客様ご提案セット</div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
                    {selectedPlan.name} × {selectedDevice.name}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    プラン・機種を変更
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    条件修正
                  </button>
                </div>
              </div>

              {/* プランと機種の2カード */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">通信プラン</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${selectedPlan.carrierStyle.badgeBg}`}
                    >
                      {selectedPlan.carrierStyle.name}
                    </span>
                  </div>
                  <div className="font-extrabold text-base text-slate-900">{selectedPlan.name}</div>
                  <div className="text-xs text-slate-600">
                    {selectedPlan.dataLabel} ／ {selectedPlan.callNote}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('plans')}
                    className="text-xs font-bold text-indigo-600 hover:underline pt-1 inline-flex items-center gap-1 cursor-pointer"
                  >
                    割引の内訳を詳しく見る
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 flex items-center gap-3.5">
                  <DeviceVisual
                    device={selectedDevice}
                    customImage={customImages[selectedDevice.id]}
                    sizeClass="w-14 h-18 shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-bold text-slate-500">おすすめ機種</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${proposalSummary.tierMeta.badgeClass}`}>
                        {proposalSummary.tierMeta.label}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          proposalSummary.compatibility.status === 'direct'
                            ? 'bg-emerald-100 text-emerald-800'
                            : proposalSummary.compatibility.isCompatible
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {proposalSummary.compatibility.status === 'direct'
                          ? '窓口取扱〇'
                          : proposalSummary.compatibility.isCompatible
                          ? '互換利用〇'
                          : '持込案内'}
                      </span>
                    </div>
                    <div className="font-extrabold text-base text-slate-900 truncate">
                      {selectedDevice.name}
                    </div>
                    <div className="text-xs text-slate-600 tabular-nums">
                      SIMフリー参考 {selectedDevice.price.toLocaleString()}円〜（{proposalSummary.tierMeta.priceRange}）
                    </div>
                  </div>
                </div>
              </div>

              {/* 期間限定割トグル */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">時期別 通信料金シミュレーション</h3>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeLimitedDiscount}
                    onChange={(e) => setIncludeLimitedDiscount(e.target.checked)}
                    className="rounded text-indigo-600 cursor-pointer"
                  />
                  <span>期間限定割・増量OP無料を反映</span>
                </label>
              </div>

              {/* 料金タイムライン3カード */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                <div className="bg-indigo-50/70 rounded-xl p-4 border border-indigo-200">
                  <div className="text-xs font-extrabold text-indigo-800">
                    {is3MonthPlan ? '① 1〜3カ月目' : '① 1〜7カ月目'}
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-indigo-950 mt-1">
                    {proposalSummary.planMonth1to7.toLocaleString()}
                    <span className="text-xs font-bold ml-1">円/月</span>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    {selectedPlan.perkValue > 0
                      ? `ポイント等実質 ${proposalSummary.planMonth1to7Effective.toLocaleString()}円`
                      : is3MonthPlan
                      ? '最大3カ月間割引適用'
                      : includeLimitedDiscount
                      ? '期間限定・増量OP無料反映'
                      : '通常割引ベース'}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200">
                  <div className="text-xs font-extrabold text-amber-700">
                    {is3MonthPlan ? '② 4〜12カ月目' : '② 8〜12カ月目'}
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">
                    {proposalSummary.planMonth8to12.toLocaleString()}
                    <span className="text-xs font-bold ml-1">円/月</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {includeLimitedDiscount && selectedPlan.zouryoApplied
                      ? `増量OP +${selectedPlan.zouryoFee}円加算後`
                      : is3MonthPlan || (includeLimitedDiscount && selectedPlan.is7MonthLimited)
                      ? '期間限定割終了・通常料金'
                      : '1年割継続 / 通常ベース'}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200">
                  <div className="text-xs font-extrabold text-slate-700">③ 2年目以降（通常）</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">
                    {proposalSummary.planYear2Normal.toLocaleString()}
                    <span className="text-xs font-bold ml-1">円/月</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {selectedPlan.perkValue > 0
                      ? `実質 ${proposalSummary.planYear2Effective.toLocaleString()}円相当`
                      : '永続割引適用後の通常料金'}
                  </div>
                </div>
              </div>

              {/* 現在月額との比較（入力時のみ表示） */}
              {diffFirst7 !== null && year1TotalDiff !== null && (
                <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 tabular-nums">
                  <div>
                    <div className="text-xs text-slate-300 font-bold">
                      現在の通信費（約{numericCurrentBill.toLocaleString()}円/月）との比較
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {diffFirst7 >= 0
                        ? `1年目トータルで約${Math.max(0, year1TotalDiff).toLocaleString()}円の節約見込み`
                        : '現在の月額より増加するプラン構成です'}
                    </div>
                  </div>
                  <div
                    className={`text-2xl font-black ${
                      diffFirst7 >= 0 ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {diffFirst7 >= 0
                      ? `-${diffFirst7.toLocaleString()}`
                      : `+${Math.abs(diffFirst7).toLocaleString()}`}
                    <span className="text-xs font-normal ml-1">円/月</span>
                  </div>
                </div>
              )}

              {/* 補足案内 */}
              <div className="space-y-2">
                {!proposalSummary.compatibility.isCompatible && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-900 flex items-center gap-2 font-bold">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      {selectedDevice.name} は {selectedPlan.carrierStyle.name} 店頭直販対象外のため、SIMフリー版の持込利用案内となります。
                    </span>
                  </div>
                )}
                <div className="flex items-start gap-2 text-[11px] text-slate-500">
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    端末価格はキャリア・キャンペーン・購入形態により異なるため、SIMフリー版参考価格を機種クラスの目安として表示しています。
                  </span>
                </div>
              </div>

              {/* 提案メモアクション */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCopyMemo}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  お客様向け提案メモをコピー
                </button>
                <button
                  type="button"
                  onClick={() => setShowMemoPreview((v) => !v)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  {showMemoPreview ? 'プレビューを閉じる' : 'メモ内容を確認'}
                </button>
                <button
                  type="button"
                  onClick={resetAllConditions}
                  className="ml-auto px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  次のお客様（条件クリア）
                </button>
              </div>

              {showMemoPreview && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>お客様提示・LINE/SMS送付用テキスト</span>
                    <button
                      type="button"
                      onClick={handleCopyMemo}
                      className="text-indigo-600 hover:underline font-extrabold cursor-pointer"
                    >
                      全文コピー
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap text-xs text-slate-700 font-mono bg-white p-3.5 rounded-lg border border-slate-200 leading-relaxed select-all">
                    {memoText}
                  </pre>
                </div>
              )}
            </section>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <div className="text-sm font-extrabold text-slate-800">
                まだプランが選択されていません
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold cursor-pointer"
              >
                条件ヒアリングへ戻る
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
