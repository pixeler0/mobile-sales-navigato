import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  RotateCcw,
  Camera,
  Trash2,
  Scale,
  CheckCircle2
} from 'lucide-react';
import { CARRIER_INFO, MAKERS, TIER_INFO } from '../data/carriers.js';
import { getBenchmarkGrade } from '../utils/deviceEngine.js';
import { DeviceVisual, CrossOsBenchmarkGrid } from './DeviceVisual.jsx';

export function CatalogTab({
  allDevices,
  customImages,
  openImageModal,
  compareList,
  toggleCompareItem,
  selectedDeviceId,
  onSelectForCounter,
  onOpenAddModal,
  onDeleteCustomDevice,
  onResetDevices,
  showToast
}) {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [makerFilter, setMakerFilter] = useState('ALL');
  const [carrierFilter, setCarrierFilter] = useState('ALL');
  const [osFilter, setOsFilter] = useState('ALL');

  const allMakers = useMemo(
    () => Array.from(new Set([...MAKERS, ...allDevices.map((d) => d.maker)])),
    [allDevices]
  );

  const filteredDevices = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return allDevices.filter((d) => {
      if (tierFilter !== 'ALL' && d.tier !== tierFilter) return false;
      if (makerFilter !== 'ALL' && d.maker !== makerFilter) return false;
      if (carrierFilter !== 'ALL' && !d.carriers.includes(carrierFilter)) return false;
      if (osFilter !== 'ALL' && d.os !== osFilter) return false;
      if (kw) {
        const hay = `${d.name} ${d.maker} ${d.brand} ${d.cpu} ${d.cameraText} ${d.otherText}`.toLowerCase();
        const tokens = kw.split(/\s+/).filter(Boolean);
        if (!tokens.every((token) => hay.includes(token))) return false;
      }
      return true;
    });
  }, [allDevices, tierFilter, makerFilter, carrierFilter, osFilter, search]);

  return (
    <div className="space-y-5">
      {/* 検索・絞込・登録バー */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              全機種スペックカタログ（全{allDevices.length}機種収録・該当{filteredDevices.length}件）
            </h2>
            <p className="text-slate-500">
              iOS / Android全機種のSIMフリー参考価格（価格帯目安）・Geekbench 6・3DMark WLE・AnTuTu・取扱キャリアを検索
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenAddModal}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              新規機種を登録
            </button>
            <button
              onClick={onResetDevices}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              初期データに戻す
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="機種名 / SoC / カメラ / FeliCa / SDなどで検索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <select
            value={makerFilter}
            onChange={(e) => setMakerFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
          >
            <option value="ALL">全メーカー</option>
            {allMakers.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
          >
            <option value="ALL">全価格ティア</option>
            <option value="Entry">エントリー (〜4.5万)</option>
            <option value="Middle">ミドル (5〜10万)</option>
            <option value="HighEnd">ハイエンド (11〜15万)</option>
            <option value="Flagship">フラッグシップ (16万〜)</option>
          </select>

          <div className="grid grid-cols-2 gap-1.5">
            <select
              value={carrierFilter}
              onChange={(e) => setCarrierFilter(e.target.value)}
              className="px-2 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
            >
              <option value="ALL">全キャリア</option>
              {Object.keys(CARRIER_INFO).map((c) => (
                <option key={c} value={c}>
                  {CARRIER_INFO[c].label}
                </option>
              ))}
            </select>
            <select
              value={osFilter}
              onChange={(e) => setOsFilter(e.target.value)}
              className="px-2 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
            >
              <option value="ALL">iOS / Android</option>
              <option value="iOS">iOS</option>
              <option value="Android">Android</option>
            </select>
          </div>
        </div>
      </section>

      {/* カタロググリッド */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDevices.map((d) => {
          const tierMeta = TIER_INFO[d.tier] || TIER_INFO.Middle;
          const grade = getBenchmarkGrade(d);
          const inCompare = compareList.includes(d.id);
          const isSelected = selectedDeviceId === d.id;
          const isCustom = String(d.id).startsWith('custom_');

          return (
            <div
              key={d.id}
              className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col justify-between gap-3 ${
                isSelected ? 'border-indigo-500 ring-1 ring-indigo-500/20' : 'border-slate-200'
              }`}
            >
              <div className="flex gap-3.5">
                <div className="flex flex-col items-center shrink-0">
                  <div className="bg-slate-50 rounded-xl p-1.5 border border-slate-200">
                    <DeviceVisual
                      device={d}
                      customImage={customImages[d.id]}
                      sizeClass="w-20 h-24"
                    />
                  </div>
                  <button
                    onClick={() => openImageModal(d.id)}
                    className="mt-1.5 text-[10px] font-bold text-slate-500 hover:text-indigo-600 flex items-center gap-0.5 cursor-pointer"
                  >
                    <Camera className="w-3 h-3" />
                    画像差替
                  </button>
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-1.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${
                            d.os === 'iOS' ? 'bg-slate-800 text-white' : 'bg-emerald-700 text-white'
                          }`}
                        >
                          {d.os}
                        </span>
                        <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                          {d.maker}
                        </span>
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${tierMeta.badgeClass}`}>
                          {tierMeta.label}
                        </span>
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${grade.badgeClass}`}>
                          {grade.grade}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900 mt-1">{d.name}</h3>
                    </div>

                    <div className="text-right tabular-nums">
                      <div className="text-[10px] font-bold text-slate-500">SIMフリー参考</div>
                      <div className="text-sm font-black text-slate-900">
                        {d.price.toLocaleString()}円〜
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {d.weight}g / {d.refreshRate}Hz
                      </div>
                    </div>
                  </div>

                  <CrossOsBenchmarkGrid device={d} compact />

                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div className="truncate">
                      <strong>ROM/RAM:</strong> {d.rom.map((r) => (r >= 1024 ? `${r / 1024}TB` : r)).join('/')}GB / {d.ram}GB ・ SD: {d.sdCard}
                    </div>
                    <div className="truncate">
                      <strong>カメラ:</strong> {d.hasTelephoto ? `[光学${d.telephotoZoom}x望遠] ` : ''}
                      {d.cameraText}
                    </div>
                    <div className="truncate">
                      <strong>電池持ち:</strong>{' '}
                      <span className="font-bold text-emerald-800">★{d.scores.battery.toFixed(1)}</span> ・ {d.batteryText}
                    </div>
                    <div className="truncate">
                      <strong>OSサポート:</strong>{' '}
                      <span className="font-bold text-indigo-800">{d.osSupportEnd}</span>（{d.osSupportDetail}）
                    </div>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {d.carriers.map((c) => (
                        <span
                          key={c}
                          className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${
                            CARRIER_INFO[c]?.bg || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {CARRIER_INFO[c]?.label || c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                <div>
                  {isCustom && (
                    <button
                      onClick={() => onDeleteCustomDevice(d.id, d.name)}
                      className="text-rose-600 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      削除
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => toggleCompareItem(d.id)}
                    className={`px-2.5 py-1.5 rounded-lg font-bold border flex items-center gap-1 cursor-pointer ${
                      inCompare
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    {inCompare ? '比較中✓' : '＋比較'}
                  </button>
                  <button
                    onClick={() => {
                      onSelectForCounter(d.id);
                      showToast(`「${d.name}」を窓口見積にセットしました`);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {isSelected ? '見積セット済' : 'この機種で見積る'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
