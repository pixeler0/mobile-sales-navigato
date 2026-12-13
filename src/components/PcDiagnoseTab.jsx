import React, { useMemo, useState } from 'react';
import {
  Laptop,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Copy,
  ChevronDown,
  Cpu,
  MemoryStick,
  HardDrive,
  Monitor,
  Award,
  Briefcase
} from 'lucide-react';
import { LAPTOP_USE_CASES, LAPTOP_PERSONAS } from '../data/laptops.js';
import {
  diagnoseLaptopRecommendation,
  buildLaptopProposalMemo
} from '../utils/laptopEngine.js';

const MOBILITY_OPTIONS = [
  { id: 'home', label: '自宅据え置きメイン', sub: '15.6〜16型・見やすさ重視' },
  { id: 'sometimes', label: '自宅＋時々持ち運び', sub: '14型・万能バランス' },
  { id: 'daily', label: '毎日通学・通勤で携帯', sub: '13〜14型・約1.3kg以下' }
];

const OS_OPTIONS = [
  { id: 'windows', label: 'Windows 希望' },
  { id: 'mac', label: 'Mac（MacBook）希望' },
  { id: 'either', label: '迷っている / どちらでも' }
];

const OFFICE_OPTIONS = [
  { id: 'need', label: 'Microsoft Office が必要' },
  { id: 'free_license', label: '大学・職場の無料ライセンスあり' },
  { id: 'none', label: '不要（Google等でOK）' }
];

const BUDGET_OPTIONS = [
  { id: 'under_8', label: '〜8万円' },
  { id: '8_13', label: '8〜13万円' },
  { id: '13_20', label: '13〜20万円' },
  { id: '20_plus', label: '20万円〜' }
];

const PRIORITY_OPTIONS = [
  { key: 'light', label: '約1kg前後の超軽量' },
  { key: 'bigscreen', label: '大画面・テンキー付き' },
  { key: 'battery', label: '電池持ち最優先' },
  { key: 'oled', label: '綺麗な画面（OLED）' },
  { key: 'support', label: '国内サポート・3年保証' },
  { key: 'ports', label: '端子充実（有線LAN/HDMI）' },
  { key: 'copilotPlus', label: 'Copilot+ PC / NPU（AI機能重視）' }
];

export function PcDiagnoseTab({
  pcState,
  setPcState,
  onResetPcState,
  onJumpToTab,
  showToast
}) {
  const [showPersonaMenu, setShowPersonaMenu] = useState(false);

  const diagnosis = useMemo(() => diagnoseLaptopRecommendation(pcState), [pcState]);

  const hasAnyInput = Boolean(
    pcState.useCase ||
      pcState.mobility ||
      pcState.osPref ||
      pcState.officeNeed ||
      pcState.budget ||
      Object.values(pcState.priorities || {}).some(Boolean)
  );

  const togglePriority = (key) => {
    setPcState((prev) => ({
      ...prev,
      priorities: {
        ...prev.priorities,
        [key]: !prev.priorities[key]
      }
    }));
  };

  const applyPersona = (persona) => {
    setPcState({
      ...persona.state,
      priorities: { ...persona.state.priorities }
    });
    setShowPersonaMenu(false);
    showToast(`想定ケース「${persona.label}」を適用しました`);
  };

  const handleCopyMemo = async () => {
    if (!diagnosis) return;
    const text = buildLaptopProposalMemo(diagnosis, pcState);
    try {
      await navigator.clipboard.writeText(text);
      showToast('ノートPC提案メモをクリップボードにコピーしました');
    } catch {
      showToast('コピーに失敗しました（ブラウザの権限をご確認ください）');
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. ヒアリングパネル */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Laptop className="w-4 h-4 text-indigo-600" />
              ノートPC ご希望条件ヒアリング
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              「機種名」ではなく売場から探すべき<strong>推奨スペック構成（CPU・RAM・SSD・GPU・画面）</strong>とおすすめメーカーを診断します
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowPersonaMenu((v) => !v)}
                className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/70 text-indigo-700 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>想定ケース</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {showPersonaMenu && (
                <div className="absolute right-0 mt-1.5 w-72 bg-white rounded-2xl border border-slate-200 shadow-lg p-1.5 z-30">
                  {LAPTOP_PERSONAS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPersona(p)}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 transition cursor-pointer"
                    >
                      <div className="font-extrabold text-slate-900 text-xs">{p.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{p.desc}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {hasAnyInput && (
              <button
                type="button"
                onClick={onResetPcState}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-bold text-slate-600 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                クリア
              </button>
            )}
          </div>
        </div>

        {/* 主な用途（必須） */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-extrabold text-slate-800 flex items-center gap-1.5">
              <span>1. 主な用途</span>
              <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold">
                必須
              </span>
            </label>
            {!pcState.useCase && (
              <span className="text-[11px] text-indigo-600 font-bold">まず用途を1つ選択してください</span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {LAPTOP_USE_CASES.map((u) => {
              const active = pcState.useCase === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setPcState((prev) => ({ ...prev, useCase: u.id }))}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="font-extrabold text-xs">{u.label}</div>
                  <div className={`text-[11px] mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                    {u.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 持ち運び・OS・Office・予算 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-slate-100">
          <div className="space-y-2">
            <label className="font-extrabold text-slate-800 block">2. 持ち運び頻度（任意）</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {MOBILITY_OPTIONS.map((opt) => {
                const active = pcState.mobility === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setPcState((prev) => ({ ...prev, mobility: prev.mobility === opt.id ? '' : opt.id }))
                    }
                    className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="font-bold text-[11px] leading-tight">{opt.label}</div>
                    <div className={`text-[10px] mt-0.5 ${active ? 'text-indigo-100' : 'text-slate-400'}`}>
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-extrabold text-slate-800 block">3. OSの希望（任意）</label>
            <div className="flex flex-wrap gap-1.5">
              {OS_OPTIONS.map((opt) => {
                const active = pcState.osPref === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setPcState((prev) => ({ ...prev, osPref: prev.osPref === opt.id ? '' : opt.id }))
                    }
                    className={`px-3 py-2 rounded-xl border font-bold text-xs transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-extrabold text-slate-800 block">
              4. Microsoft Office の状況（重複購入防止・重要）
            </label>
            <div className="flex flex-wrap gap-1.5">
              {OFFICE_OPTIONS.map((opt) => {
                const active = pcState.officeNeed === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setPcState((prev) => ({
                        ...prev,
                        officeNeed: prev.officeNeed === opt.id ? '' : opt.id
                      }))
                    }
                    className={`px-3 py-2 rounded-xl border font-bold text-xs transition cursor-pointer ${
                      active
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-extrabold text-slate-800 block">5. ご予算目安（任意）</label>
            <div className="flex flex-wrap gap-1.5">
              {BUDGET_OPTIONS.map((opt) => {
                const active = pcState.budget === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setPcState((prev) => ({ ...prev, budget: prev.budget === opt.id ? '' : opt.id }))
                    }
                    className={`px-3 py-2 rounded-xl border font-bold text-xs transition cursor-pointer ${
                      active
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* こだわりポイント */}
        <div className="space-y-2 pt-1 border-t border-slate-100">
          <label className="font-extrabold text-slate-800 block">6. 重視ポイント（複数選択可）</label>
          <div className="flex flex-wrap gap-1.5">
            {PRIORITY_OPTIONS.map((p) => {
              const active = Boolean(pcState.priorities?.[p.key]);
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => togglePriority(p.key)}
                  className={`px-3 py-1.5 rounded-xl border font-bold text-xs transition cursor-pointer ${
                    active
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-800'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  {active ? '✓ ' : ''}
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. 診断結果 */}
      {!diagnosis ? (
        <section className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Laptop className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-slate-900">
            まずは「1. 主な用途」を選択してください
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            用途を選ぶだけで、売場から探すべき「最低ライン／4〜5年快適ライン」のスペック構成・Office注意点・おすすめメーカーTOP4が即座に表示されます。右上の「想定ケース」からワンタップ練習も可能です。
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {/* 推奨構成メインカード */}
          <section className="bg-white rounded-2xl border border-indigo-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-extrabold mb-1">
                  <Award className="w-3.5 h-3.5" />
                  <span>売場で探すべき推奨スペック診断結果</span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">{diagnosis.title}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold">
                  予算目安：{diagnosis.recommendedSpec.priceBand}
                </div>
                <button
                  type="button"
                  onClick={handleCopyMemo}
                  className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  学習メモをコピー
                </button>
              </div>
            </div>

            {/* 最低ライン vs 推奨ライン */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                <div className="font-extrabold text-slate-700 flex items-center justify-between">
                  <span>最低動作ライン（予算重視時の下限）</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-700">MINIMUM</span>
                </div>
                <div className="space-y-1.5 text-slate-700">
                  <div className="flex items-start gap-2">
                    <Cpu className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                    <span>
                      <strong>CPU：</strong>
                      {diagnosis.minimumSpec.cpu}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MemoryStick className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                    <span>
                      <strong>RAM：</strong>
                      {diagnosis.minimumSpec.ram}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <HardDrive className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                    <span>
                      <strong>SSD：</strong>
                      {diagnosis.minimumSpec.ssd}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50/40 p-4 space-y-2.5">
                <div className="font-extrabold text-indigo-900 flex items-center justify-between">
                  <span>4〜5年快適・推奨ライン（店頭提案の基準）</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-600 text-white">RECOMMENDED</span>
                </div>
                <div className="space-y-1.5 text-slate-800">
                  <div className="flex items-start gap-2">
                    <Cpu className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <span>
                      <strong>CPU：</strong>
                      {diagnosis.recommendedSpec.cpu}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MemoryStick className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <span>
                      <strong>RAM：</strong>
                      {diagnosis.recommendedSpec.ram}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <HardDrive className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <span>
                      <strong>SSD：</strong>
                      {diagnosis.recommendedSpec.ssd}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Monitor className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <span>
                      <strong>GPU：</strong>
                      {diagnosis.recommendedSpec.gpu}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <span>
                      <strong>NPU / AI：</strong>
                      {diagnosis.recommendedSpec.npu}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                    <span>
                      <strong>画面・重量：</strong>
                      {diagnosis.recommendedSpec.screenAndWeight}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Office & OS & NPU(Copilot+ PC) アドバイス */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div
                className={`rounded-xl border p-3.5 leading-relaxed ${
                  diagnosis.officeAdvice.level === 'warning'
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                }`}
              >
                <div className="font-extrabold flex items-center gap-1.5 mb-1">
                  {diagnosis.officeAdvice.level === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  <span>{diagnosis.officeAdvice.title}</span>
                </div>
                <p>{diagnosis.officeAdvice.text}</p>
              </div>

              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-sky-950 leading-relaxed">
                <div className="font-extrabold mb-1">OS選定アドバイス（Windows / Mac / Arm）</div>
                <p>{diagnosis.osAdvice}</p>
              </div>

              <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-3.5 text-violet-950 leading-relaxed">
                <div className="font-extrabold flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                  <span>{diagnosis.npuAdvice.title}</span>
                </div>
                <p>{diagnosis.npuAdvice.text}</p>
              </div>
            </div>

            {/* 注意アラート */}
            {diagnosis.warnings.length > 0 && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 text-xs text-rose-900 space-y-1">
                <div className="font-extrabold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>店頭接客での確認・注意点</span>
                </div>
                <ul className="list-disc pl-5 space-y-0.5">
                  {diagnosis.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 接客フレーズ */}
            <div className="rounded-xl bg-slate-900 text-slate-100 p-3.5 text-xs leading-relaxed">
              <span className="text-amber-300 font-extrabold">そのまま使える接客フレーズ：</span>
              <span className="ml-1">{diagnosis.salesTalk}</span>
            </div>
          </section>

          {/* おすすめメーカー TOP4 */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  この条件に合うおすすめメーカー TOP4（全11社から自動選出）
                </h3>
                <p className="text-xs text-slate-500">
                  売場でどのメーカーのコーナーから案内すべきかの目安です
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onJumpToTab('pc-cpu')}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  CPU比較を見る →
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToTab('pc-compare')}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white cursor-pointer"
                >
                  売場POPを比較する →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {diagnosis.recommendedMakers.map((m, idx) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-slate-200 p-4 space-y-2 hover:border-indigo-200 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-black">
                          #{idx + 1}
                        </span>
                        <span className="font-black text-sm text-slate-900">{m.maker}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {m.os}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-indigo-700 mt-0.5">{m.series}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-extrabold text-[11px] shrink-0">
                      適合 {m.matchScore}%
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{m.summary}</p>
                  {m.matchReasons.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {m.matchReasons.map((r) => (
                        <span
                          key={r}
                          className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold"
                        >
                          ✓ {r}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="text-[11px] text-amber-900 bg-amber-50/80 border border-amber-200/80 rounded-lg px-2.5 py-1.5">
                    <strong>注意点：</strong>
                    {m.cons[0]}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
