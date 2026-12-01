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
  Award,
  Info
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

export function CounterTab({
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
  const [showMemoPreview, setShowMemoPreview] = useState(false);
  const [openSection, setOpenSection] = useState('all'); // 'all' | 'plan' | 'net' | 'device'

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

  const handleCopyMemo = async () => {
    const text = buildCustomerMemoText({
      plan: selectedPlan,
      device: selectedDevice,
      proposalSummary,
      currentBill: planState.currentBill,
      includeLimitedDiscount
    });
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('fallback');
      }
      showToast('お客様提示用の見積りメモをクリップボードにコピーしました');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('お客様提示用の見積りメモをコピーしました');
    }
  };

  const memoText = buildCustomerMemoText({
    plan: selectedPlan,
    device: selectedDevice,
    proposalSummary,
    currentBill: planState.currentBill,
    includeLimitedDiscount
  });

  const isSeniorAge = planState.ageGroup === 'senior60' || planState.ageGroup === 'senior65';
  const diffFirst7 =
    proposalSummary && planState.currentBill > 0
      ? planState.currentBill - proposalSummary.planMonth1to7
      : null;
  const is3MonthPlan = Boolean(includeLimitedDiscount && selectedPlan?.is3MonthLimited);
  const firstPeriodMonths = is3MonthPlan ? 3 : 7;
  const secondPeriodMonths = 12 - firstPeriodMonths;
  const year1TotalDiff =
    proposalSummary && planState.currentBill > 0
      ? planState.currentBill * 12 -
        (proposalSummary.planMonth1to7 * firstPeriodMonths +
          proposalSummary.planMonth8to12 * secondPeriodMonths)
      : null;

  const topPlansForStrip = evaluatedPlans.slice(0, 6);
  const topDevicesForList = scoredDevices.slice(0, 10);

  return (
    <div className="space-y-5">
      {/* 1. 窓口ペルソナワンタップバー */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span className="text-xs sm:text-sm font-extrabold text-slate-900">
              店頭ヒアリング・ワンタップ想定ケース
            </span>
            <span className="hidden sm:inline text-xs text-slate-500">
              — 来店客の要望に近いパターンを選ぶと通信プラン・端末要望条件が一括セットされます
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenRubric}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-indigo-600" />
              iOS/Android評価基準
            </button>
            <button
              onClick={resetAllConditions}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-600 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              条件リセット
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2">
          {SALES_PERSONAS.map((persona) => {
            const active = activePersonaId === persona.id;
            return (
              <button
                key={persona.id}
                onClick={() => applyPersona(persona)}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                  active
                    ? 'bg-indigo-50 border-indigo-600 ring-1 ring-indigo-600/30'
                    : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-slate-50/70'
                }`}
              >
                <div>
                  <span
                    className={`inline-block text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                      active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {persona.badge}
                  </span>
                  <div className="font-extrabold text-xs text-slate-900 mt-1 leading-snug">
                    {persona.label}
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 mt-1 line-clamp-2">{persona.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. 統合ご提案サマリーパネル（選択中通信プラン × 機種価格帯目安） */}
      {selectedPlan && selectedDevice && proposalSummary ? (
        <section className="bg-white rounded-2xl border-2 border-indigo-200 p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-3">
              {/* Plan pill */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500">選択中の通信プラン</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${selectedPlan.carrierStyle.badgeBg}`}
                  >
                    {selectedPlan.carrierStyle.name}
                  </span>
                </div>
                <div className="font-extrabold text-sm text-slate-900 mt-0.5">
                  {selectedPlan.name}
                </div>
                <div className="text-[11px] text-slate-500">{selectedPlan.dataLabel}</div>
              </div>

              <span className="text-lg font-extrabold text-indigo-400">＋</span>

              {/* Device pill */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex items-center gap-2.5">
                <DeviceVisual
                  device={selectedDevice}
                  customImage={customImages[selectedDevice.id]}
                  sizeClass="w-10 h-12 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold text-slate-500">選択中の機種</span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${
                        selectedDevice.os === 'iOS'
                          ? 'bg-slate-800 text-white'
                          : 'bg-emerald-700 text-white'
                      }`}
                    >
                      {selectedDevice.os}
                    </span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${proposalSummary.tierMeta.badgeClass}`}
                    >
                      {proposalSummary.tierMeta.label}
                    </span>
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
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
                        ? 'SIMフリー/親回線互換'
                        : '持ち込み前提'}
                    </span>
                  </div>
                  <div className="font-extrabold text-sm text-slate-900 mt-0.5">
                    {selectedDevice.name}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    SIMフリー参考 {selectedDevice.price.toLocaleString()}円〜 / GB6 S:{selectedDevice.geekbenchSingle.toLocaleString()} / WLE:{selectedDevice.threeDMarkWLE.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleCopyMemo}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                お客様向け提案メモをコピー
              </button>
              <button
                onClick={() => setShowMemoPreview((v) => !v)}
                className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                {showMemoPreview ? 'メモを閉じる' : 'メモ表示'}
              </button>
              <button
                onClick={() => onNavigateTab('plans')}
                className="px-3 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-xs font-bold text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                プラン内訳
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 端末価格帯の考え方案内 & 期間限定割トグル */}
          <div className="bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-start sm:items-center gap-1.5 text-slate-600">
              <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                端末価格はキャリア・キャンペーン・購入形態により異なるため、<strong>SIMフリー版参考価格を「機種クラス（レンジ）の目安」</strong>として表示しています。
              </span>
            </div>

            <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer shrink-0 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
              <input
                type="checkbox"
                checked={includeLimitedDiscount}
                onChange={(e) => setIncludeLimitedDiscount(e.target.checked)}
                className="rounded text-indigo-600 cursor-pointer"
              />
              <span>期間限定割・増量OP無料を反映</span>
            </label>
          </div>

          {/* 通信料金タイムライン + 機種価格帯目安 + 現在比 */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="bg-indigo-50/70 rounded-xl p-3 border border-indigo-200">
              <div className="text-[11px] font-extrabold text-indigo-800">
                {is3MonthPlan ? '① 通信料 1〜3カ月目' : '① 通信料 1〜7カ月目'}
              </div>
              <div className="text-xl sm:text-2xl font-black text-indigo-950 tabular-nums mt-0.5">
                {proposalSummary.planMonth1to7.toLocaleString()}
                <span className="text-xs font-bold ml-0.5">円/月</span>
              </div>
              <div className="text-[10px] text-slate-600 tabular-nums mt-1">
                {selectedPlan.perkValue > 0
                  ? `ポイント等実質 ${proposalSummary.planMonth1to7Effective.toLocaleString()}円`
                  : is3MonthPlan
                  ? '最大3カ月間割引適用'
                  : includeLimitedDiscount
                  ? '期間限定・増量OP無料反映'
                  : '通常割引ベース'}
              </div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-slate-200">
              <div className="text-[11px] font-extrabold text-amber-700">
                {is3MonthPlan ? '② 通信料 4〜12カ月目' : '② 通信料 8〜12カ月目'}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {proposalSummary.planMonth8to12.toLocaleString()}
                <span className="text-xs font-bold ml-0.5">円/月</span>
              </div>
              <div className="text-[10px] text-slate-500 tabular-nums mt-1">
                {includeLimitedDiscount && selectedPlan.zouryoApplied
                  ? `増量OP +${selectedPlan.zouryoFee}円加算後`
                  : is3MonthPlan || (includeLimitedDiscount && selectedPlan.is7MonthLimited)
                  ? '期間限定割終了・通常料金'
                  : '1年割継続 / 通常ベース'}
              </div>
            </div>

            <div className="bg-white rounded-xl p-3 border border-slate-200">
              <div className="text-[11px] font-extrabold text-slate-700">③ 通信料 2年目以降（通常）</div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {proposalSummary.planYear2Normal.toLocaleString()}
                <span className="text-xs font-bold ml-0.5">円/月</span>
              </div>
              <div className="text-[10px] text-slate-500 tabular-nums mt-1">
                {selectedPlan.perkValue > 0
                  ? `実質 ${proposalSummary.planYear2Effective.toLocaleString()}円相当`
                  : '永続割引適用後の通常料金'}
              </div>
            </div>

            <div className="bg-emerald-50/70 rounded-xl p-3 border border-emerald-200">
              <div className="text-[11px] font-extrabold text-emerald-800 flex items-center justify-between gap-1">
                <span>④ 機種価格帯目安</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/80 border border-emerald-200 text-emerald-900">
                  {proposalSummary.tierMeta.priceRange}
                </span>
              </div>
              <div className="text-base sm:text-lg font-black text-emerald-950 tabular-nums mt-0.5">
                SIMフリー {selectedDevice.price.toLocaleString()}
                <span className="text-xs font-bold ml-0.5">円〜</span>
              </div>
              <div className="text-[10px] text-emerald-800 mt-1">
                {proposalSummary.tierMeta.label}（※キャリア実売価は変動）
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 bg-slate-900 text-white rounded-xl p-3 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-bold text-slate-300">現在の通信費との比較</div>
                {diffFirst7 !== null ? (
                  <div
                    className={`text-xl font-black tabular-nums mt-0.5 ${
                      diffFirst7 >= 0 ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {diffFirst7 >= 0 ? `-${diffFirst7.toLocaleString()}` : `+${Math.abs(diffFirst7).toLocaleString()}`}
                    <span className="text-xs font-normal ml-0.5">円/月</span>
                  </div>
                ) : (
                  <div className="text-sm font-bold text-slate-300 mt-1">現在の月額未入力</div>
                )}
              </div>
              {diffFirst7 !== null && year1TotalDiff !== null && (
                <div className="text-[10px] text-slate-300 mt-1 tabular-nums">
                  {diffFirst7 >= 0
                    ? `初月おトク（1年目計 約${Math.max(0, year1TotalDiff).toLocaleString()}円減）`
                    : `現在 約${planState.currentBill.toLocaleString()}円との初月差額`}
                </div>
              )}
            </div>
          </div>

          {!proposalSummary.compatibility.isCompatible && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl px-3.5 py-2 text-xs text-amber-900 flex items-center gap-2 font-bold">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                補足: {selectedDevice.name} は {selectedPlan.carrierStyle.name} 店頭直販対象外のため、Apple/Google/メーカー版（SIMフリー）での持込利用案内となります。
              </span>
            </div>
          )}

          {showMemoPreview && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>お客様提示・LINE/SMS送付用テキストプレビュー</span>
                <button
                  onClick={handleCopyMemo}
                  className="text-indigo-600 hover:underline font-extrabold cursor-pointer"
                >
                  全文コピー
                </button>
              </div>
              <pre className="whitespace-pre-wrap text-xs text-slate-700 font-mono bg-white p-3 rounded-lg border border-slate-200 leading-relaxed select-all">
                {memoText}
              </pre>
            </div>
          )}
        </section>
      ) : (
        <section className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 font-bold">
          現在の絞り込み条件に合致するプランまたは端末がありません。条件を緩めるかリセットしてください。
        </section>
      )}

      {/* 3. メイン2カラム：左ヒアリング × 右推奨リスト */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 左カラム: 連動ヒアリング条件 */}
        <aside className="lg:col-span-5 space-y-4">
          {/* セクション切替ピル */}
          <div className="bg-white rounded-xl border border-slate-200 p-1 flex gap-1 text-xs font-bold">
            {[
              { id: 'all', label: 'すべて表示' },
              { id: 'plan', label: '① データ・年齢' },
              { id: 'net', label: '② ネット・家族・通話' },
              { id: 'device', label: '③ 端末要望' }
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setOpenSection(s.id)}
                className={`flex-1 py-1.5 px-2 rounded-lg transition cursor-pointer ${
                  openSection === s.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Card A: データ・年齢・キャリア前提 */}
          {(openSection === 'all' || openSection === 'plan') && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Wifi className="w-4 h-4 text-indigo-600" />
                  1. データ容量・年齢・利用環境
                </h2>
                <span className="text-sm font-black text-indigo-700 tabular-nums">
                  {planState.dataGB > 100 ? '無制限目安' : `月 ${planState.dataGB} GB`}
                </span>
              </div>

              <div>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {[1, 3, 5, 15, 20, 30, 50, 100].map((gb) => (
                    <button
                      key={gb}
                      onClick={() => setPlanState((p) => ({ ...p, dataGB: gb }))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        planState.dataGB === gb
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {gb >= 100 ? '無制限' : `${gb}GB`}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={1}
                  max={120}
                  value={planState.dataGB}
                  onChange={(e) => setPlanState((p) => ({ ...p, dataGB: Number(e.target.value) }))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                  利用者の年齢区分
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {[
                    { id: 'adult', label: '23〜59歳(一般)' },
                    { id: 'u22', label: '19〜22歳(U22)' },
                    { id: 'u18', label: '16〜18歳(U18)' },
                    { id: 'u15', label: '13〜15歳(U15)' },
                    { id: 'u12', label: '12歳以下(U12)' },
                    { id: 'senior60', label: '60〜64歳' },
                    { id: 'senior65', label: '65歳以上' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setPlanState((p) => ({ ...p, ageGroup: item.id }))}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border text-left cursor-pointer ${
                        planState.ageGroup === item.id
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {isSeniorAge && !deviceState.prioSenior && (
                  <button
                    onClick={() =>
                      setDeviceState((d) => ({
                        ...d,
                        prioSenior: true,
                        makers: d.makers.includes('シニアスマホ') ? d.makers : [...d.makers, 'シニアスマホ']
                      }))
                    }
                    className="mt-2 w-full py-1.5 px-3 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 text-[11px] font-bold hover:bg-emerald-100 cursor-pointer text-left flex items-center justify-between"
                  >
                    <span>60歳以上が選択中です。シニアスマホ優先ONにしますか？</span>
                    <span className="underline">ONにする</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">現在の支払い月額目安</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step={500}
                      min={0}
                      value={planState.currentBill}
                      onChange={(e) =>
                        setPlanState((p) => ({ ...p, currentBill: Number(e.target.value) || 0 }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-bold tabular-nums"
                    />
                    <span className="text-slate-500 shrink-0">円</span>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">番号移行(アップグレード割)</label>
                  <select
                    value={planState.upgradeFrom}
                    onChange={(e) => setPlanState((p) => ({ ...p, upgradeFrom: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="none">なし（通常新規/MNP）</option>
                    <option value="uq_to_au">UQ ➔ au移行 (-2,640円×12M)</option>
                    <option value="ym_to_sb">Y!mobile ➔ SB移行</option>
                    <option value="linemo_to_sb">LINEMO ➔ SB移行</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Card B: 自宅ネット・でんき・家族・カード・通話 */}
          {(openSection === 'all' || openSection === 'net') && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5 shadow-xs text-xs">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Home className="w-4 h-4 text-indigo-600" />
                2. 固定回線・家族割・カード・通話・こだわり
              </h2>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">自宅のネット</label>
                  <select
                    value={planState.broadband}
                    onChange={(e) => setPlanState((p) => ({ ...p, broadband: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="none">なし / 他社</option>
                    <option value="docomo">ドコモ光 / home 5G</option>
                    <option value="au">auひかり / WiMAX等</option>
                    <option value="softbank">SoftBank光 / Air / NURO</option>
                    <option value="rakuten">楽天ひかり / Turbo</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">でんき契約</label>
                  <select
                    value={planState.denki}
                    onChange={(e) => setPlanState((p) => ({ ...p, denki: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="none">指定なし</option>
                    <option value="docomo">ドコモでんき</option>
                    <option value="au">auでんき</option>
                    <option value="softbank">おうちでんき (SB/Y!)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">家族のキャリア</label>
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
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="none">家族割なし(単身)</option>
                    <option value="docomo">ドコモ家族(3回線〜等)</option>
                    <option value="au">au / UQ 家族</option>
                    <option value="softbank">SoftBank / Y! 家族</option>
                    <option value="rakuten">楽天モバイル 家族</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">お支払いカード</label>
                  <select
                    value={planState.card}
                    onChange={(e) => setPlanState((p) => ({ ...p, card: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                  >
                    <option value="none">指定なし</option>
                    <option value="dcard">dカード (通常)</option>
                    <option value="dcard_gold">dカード GOLD/PLATINUM</option>
                    <option value="aupay">au PAY カード</option>
                    <option value="aupay_gold">au PAY ゴールド</option>
                    <option value="paypay">PayPayカード</option>
                    <option value="paypay_gold">PayPayゴールド</option>
                    <option value="rakuten">楽天カード</option>
                  </select>
                </div>
              </div>

              {planState.familyCarrier !== 'none' && (
                <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-700">家族の合計回線数:</span>
                  <div className="flex gap-1.5">
                    {[2, 3].map((cnt) => (
                      <button
                        key={cnt}
                        onClick={() => setPlanState((p) => ({ ...p, familyCount: cnt }))}
                        className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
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

              <div className="flex flex-wrap gap-3">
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
                    className="rounded text-rose-600 cursor-pointer"
                  />
                  <span>ドコモ利用20年以上(-220円)</span>
                </label>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-700 block mb-1.5">国内通話スタイル</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'none', label: 'ほぼしない' },
                    { id: 'short', label: '5分/10分定額' },
                    { id: 'unlimited', label: '24時間無料' }
                  ].map((ct) => (
                    <button
                      key={ct.id}
                      onClick={() => setPlanState((p) => ({ ...p, callType: ct.id }))}
                      className={`py-1.5 px-2 rounded-lg font-bold border text-center cursor-pointer ${
                        planState.callType === ct.id
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-900'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {ct.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-700 block mb-1.5">ご希望サービス・制約</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { key: 'singleFriendly', label: 'セット割不要(単身)', icon: UserCheck },
                    { key: 'storeSupport', label: 'ショップ対面対応', icon: Store },
                    { key: 'lineFree', label: 'LINEギガゼロ', icon: MessageCircle },
                    { key: 'overseas', label: '海外ローミング', icon: Globe },
                    { key: 'dazn', label: 'DAZN見放題', icon: Tv },
                    { key: 'unext', label: 'U-NEXT見放題', icon: Tv }
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = Boolean(planState.needs[item.key]);
                    return (
                      <button
                        key={item.key}
                        onClick={() => toggleNeed(item.key)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-bold text-left cursor-pointer ${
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

          {/* Card C: 端末のご希望条件（OS横断ベンチ・カメラ・こだわり・メーカー） */}
          {(openSection === 'all' || openSection === 'device') && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5 shadow-xs text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-indigo-600" />
                  3. ご希望端末（3Dゲーム・カメラ・シリーズ）
                </h2>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1.5 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-600" />
                  ゲーム・動作快適度 (OS共通 Geekbench6 / 3DMark基準)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'none', label: 'ほぼしない', sub: 'SNS・LINE中心' },
                    { id: 'light', label: 'ライト〜中量級', sub: 'WLE 700〜 / パズル系' },
                    { id: 'heavy', label: '3Dゲーム快適', sub: 'WLE 2,500+ / 原神中〜高' },
                    { id: 'pro', label: 'ガチ最高設定', sub: 'WLE 5,000+ / 120Hz冷却' }
                  ].map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setDeviceState((d) => ({ ...d, gameMode: g.id }))}
                      className={`p-2 rounded-lg border text-left cursor-pointer ${
                        deviceState.gameMode === g.id
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-950 font-bold'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-[11px] font-bold">{g.label}</div>
                      <div className="text-[10px] text-slate-500">{g.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <label className="font-bold text-slate-700 block mb-1.5 flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5 text-indigo-600" />
                  カメラ・ズーム希望
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'basic', label: '日常メモ程度' },
                    { id: 'good', label: '夜景・人物綺麗に' },
                    { id: 'telephoto', label: '専用光学望遠重視' }
                  ].map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setDeviceState((d) => ({ ...d, cameraMode: c.id }))}
                      className={`py-1.5 px-2 rounded-lg border font-bold text-center cursor-pointer ${
                        deviceState.cameraMode === c.id
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-950'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {[
                  { key: 'prioBattery', label: '電池持ち重視' },
                  { key: 'prioLight', label: '軽量(180g以下)' },
                  { key: 'prioCost', label: 'コスパ重視' },
                  { key: 'prioRom', label: 'ROM 256GB〜' },
                  { key: 'prioSenior', label: 'シニア機優先' },
                  { key: 'prioFoldable', label: '折りたたみ候補' }
                ].map((item) => (
                  <label
                    key={item.key}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border cursor-pointer font-semibold ${
                      deviceState[item.key]
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-600'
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

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-bold text-slate-700">対象メーカー絞り込み</span>
                  <div className="flex gap-1">
                    {[
                      { id: 'ALL', label: '全機種', val: [...MAKERS] },
                      { id: 'BIG3', label: '3大ブランド', val: ['iPhone', 'GALAXY', 'Pixel'] },
                      { id: 'IOS', label: 'iPhoneのみ', val: ['iPhone'] },
                      { id: 'ANDROID', label: 'Androidのみ', val: MAKERS.filter((m) => m !== 'iPhone') }
                    ].map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => setDeviceState((d) => ({ ...d, makers: preset.val }))}
                        className="px-2 py-0.5 rounded bg-slate-100 hover:bg-indigo-100 text-[10px] font-bold text-slate-700 cursor-pointer"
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
                        onClick={() => toggleMaker(m)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600'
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
        </aside>

        {/* 右カラム: プラン候補ストリップ × 端末セット提案リスト */}
        <section className="lg:col-span-7 space-y-4">
          {/* A. おすすめ通信プラン切り替えストリップ */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                おすすめ通信プラン候補（クリックで見積反映）
              </h3>
              <button
                onClick={() => onNavigateTab('plans')}
                className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                全{evaluatedPlans.length}プランを比較
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {topPlansForStrip.map((plan, idx) => {
                const isSelected = selectedPlan?.id === plan.id;
                const price1to7 = includeLimitedDiscount
                  ? plan.firstYearPayment
                  : plan.monthlyPayment;
                return (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-extrabold text-indigo-700">
                          #{idx + 1} 一致{plan.matchScore}%
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${plan.carrierStyle.badgeBg}`}
                        >
                          {plan.carrierStyle.name}
                        </span>
                      </div>
                      <div className="font-extrabold text-xs text-slate-900 mt-1 line-clamp-1">
                        {plan.name}
                      </div>
                    </div>
                    <div className="flex items-baseline justify-between mt-2 pt-1.5 border-t border-slate-100 tabular-nums">
                      <span className="text-[10px] text-slate-500">1〜7カ月目</span>
                      <span className="text-sm font-black text-slate-900">
                        {price1to7.toLocaleString()}円
                        <span className="text-[10px] font-normal text-slate-500">/月</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* B. 通信プランと合わせた端末おすすめ TOP10 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  選択プランと相性の良い おすすめ機種（機種クラス＆性能比較）
                </h3>
                <p className="text-[11px] text-slate-500">
                  各カードに「価格帯クラス（SIMフリー参考）」と Geekbench 6 / 3DMark WLE / AnTuTu を同時表示中
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                  <input
                    type="checkbox"
                    checked={deviceState.syncCarrierWithPlan}
                    onChange={(e) =>
                      setDeviceState((d) => ({ ...d, syncCarrierWithPlan: e.target.checked }))
                    }
                    className="rounded text-indigo-600 cursor-pointer"
                  />
                  <span>選択プランキャリア優先</span>
                </label>
                <button
                  onClick={() => onNavigateTab('compare')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Scale className="w-3.5 h-3.5" />
                  比較表({compareList.length})
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {topDevicesForList.map((d, idx) => {
                const isSelected = selectedDevice?.id === d.id;
                const tierMeta = TIER_INFO[d.tier] || TIER_INFO.Middle;
                const grade = getBenchmarkGrade(d);
                const compat = selectedPlan
                  ? evaluateCarrierHandling(d, [selectedPlan.carrierKey])
                  : d.carrierStatus;
                const inCompare = compareList.includes(d.id);

                return (
                  <div
                    key={d.id}
                    onClick={() => setSelectedDeviceId(d.id)}
                    className={`rounded-2xl border p-3.5 transition cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/30 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-white hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row gap-3.5">
                      <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-2 shrink-0">
                        <div className="relative bg-slate-50 rounded-xl p-1.5 border border-slate-200">
                          <span
                            className={`absolute -top-2 -left-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                              idx === 0
                                ? 'bg-amber-400 text-slate-950 border-amber-300'
                                : 'bg-slate-800 text-white border-slate-700'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <DeviceVisual
                            device={d}
                            customImage={customImages[d.id]}
                            sizeClass="w-20 h-24 sm:w-24 sm:h-28"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openImageModal(d.id);
                          }}
                          className="text-[10px] font-bold text-slate-500 hover:text-indigo-600 cursor-pointer"
                        >
                          画像差替
                        </button>
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1">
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
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                条件一致 {d.matchPercent}%
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  compat.status === 'direct'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : compat.isCompatible
                                    ? 'bg-sky-50 text-sky-700 border border-sky-200'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {compat.status === 'direct'
                                  ? '窓口取扱〇'
                                  : compat.isCompatible
                                  ? '互換利用〇'
                                  : 'SIMフリー持込'}
                              </span>
                            </div>
                            <h4 className="text-base font-extrabold text-slate-900 mt-1">
                              {d.name}{' '}
                              <span className="text-xs font-semibold text-slate-500">
                                ({d.weight}g / {d.refreshRate}Hz / {d.hasTelephoto ? `光学${d.telephotoZoom}倍望遠` : '望遠レンズなし'})
                              </span>
                            </h4>
                          </div>

                          {/* 右側 機種クラス（SIMフリー参考価格目安） */}
                          <div className="text-right tabular-nums shrink-0 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                            <div className="text-[10px] font-bold text-slate-500">
                              {tierMeta.label} ({tierMeta.priceRange})
                            </div>
                            <div className="text-sm sm:text-base font-black text-slate-900">
                              SIMフリー {d.price.toLocaleString()}
                              <span className="text-[11px] font-bold">円〜</span>
                            </div>
                            <div className="text-[10px] text-slate-500">
                              ※実売はキャリアで変動
                            </div>
                          </div>
                        </div>

                        {/* OS横断ベンチマーク3指標 */}
                        <CrossOsBenchmarkGrid device={d} compact />

                        {/* 理由と注意 */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap gap-1.5 text-[11px]">
                            {d.reasons.slice(0, 2).map((r, i) => (
                              <span key={i} className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                                {r}
                              </span>
                            ))}
                            {d.warnings.slice(0, 1).map((w, i) => (
                              <span key={i} className="inline-flex items-center gap-1 text-amber-800 font-semibold">
                                <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                                {w}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompareItem(d.id);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                inCompare
                                  ? 'bg-slate-800 text-white border-slate-800'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              {inCompare ? '比較中✓' : '＋比較'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDeviceId(d.id);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                              }`}
                            >
                              {isSelected ? '提案にセット中' : '提案にセット'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
