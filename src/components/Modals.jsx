import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Upload,
  RotateCcw,
  Sparkles,
  Award,
  Image as ImageIcon,
  Plus,
  Copy,
  Printer,
  FileText,
  Wifi,
  Smartphone
} from 'lucide-react';
import { MAKERS, CARRIER_INFO, BENCHMARK_EXPLAINER } from '../data/carriers.js';
import { estimateCrossOsBenchmarks } from '../data/devices.js';
import { buildCustomerMemoText } from '../utils/deviceEngine.js';
import { OFFICIAL_IMAGE_SOURCES } from '../data/officialImageSources.js';

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2 text-xs sm:text-sm font-bold animate-fade-in">
      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function ConfirmDialog({ dialog, onClose }) {
  if (!dialog) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-slate-200 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">{dialog.title}</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{dialog.message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            キャンセル
          </button>
          <button
            onClick={() => {
              dialog.onConfirm?.();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
          >
            {dialog.confirmLabel || '実行する'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function RubricModal({ open, onClose }) {
  if (!open) return null;
  const criteria = [
    {
      axis: 'CPU性能（Geekbench 6 Single / Multi）',
      stars: [
        '★5.0: GB6 Single 3,400+ (A20 Pro / SD 8 Elite Gen 5 / A19 / Find X9)',
        '★4.5: GB6 Single 2,600〜3,399 (A19 17e / A18 / Tensor G6)',
        '★3.5〜4.0: GB6 Single 1,300〜2,599 (Pixel 10a / Galaxy A57 / Alpha 2)',
        '★2.5〜3.0: GB6 Single 650〜1,299 (ミドル〜日常標準)'
      ]
    },
    {
      axis: 'ゲーム実力（3DMark WLE + 安定率 + 画面Hz）',
      stars: [
        '★5.0 (SS): WLE 5,100+ かつ 持続3,200+ かつ 120Hz',
        '★4.5 (S): WLE 3,500+（薄型や折りたたみ等の熱制限機を含む）',
        '★4.0 (A): WLE 2,500〜3,499 または 60Hz画面制限のハイエンド',
        '★2.5〜3.5 (B): WLE 800〜2,499（中画質・軽量〜パズルゲーム向き）',
        '★1.5〜2.0 (C): WLE 800未満（通話・LINE・SNS中心）'
      ]
    },
    {
      axis: 'メインカメラ・光学望遠カメラ',
      stars: [
        'メイン ★5.0: 大型センサー(1型〜1/1.3型)・可変絞り・Pro/Ultra最上位',
        '望遠 ★5.0: 光学5倍〜連続ズームペリスコープ専用レンズ搭載',
        '望遠 ★4.0〜4.5: 専用の光学2倍〜3倍望遠レンズ搭載',
        '望遠 ★2.5: 専用望遠なし（高画素2倍インセンサー・クロップ対応）'
      ]
    },
    {
      axis: '電池持ち・価格コスパ',
      stars: [
        '電池 ★5.0: 5,000〜7,000mAh級 / Pro Max / 省電力Pro IGZO長期駆動',
        'コスパ ★5.0: 同性能帯で圧倒的に安価（2〜8万円台の高完成度機）'
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 shadow-xl border border-slate-200 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-extrabold text-slate-900">
              OS横断ベンチマーク＆6段階★評価基準ルール
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {BENCHMARK_EXPLAINER.map((b, idx) => (
            <div key={idx} className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold text-xs sm:text-sm text-indigo-900">{b.metric}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                  {b.scope}
                </span>
              </div>
              <p className="text-xs text-slate-700">{b.meaning}</p>
              <p className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                接客トーク例: {b.salesTip}
              </p>
              <div className="text-[11px] text-slate-500 font-medium">{b.thresholds}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {criteria.map((c, idx) => (
            <div key={idx} className="bg-white rounded-xl p-3.5 border border-slate-200">
              <h4 className="font-extrabold text-xs text-slate-900 mb-2">{c.axis}</h4>
              <ul className="space-y-1 text-[11px] text-slate-600">
                {c.stars.map((s, sIdx) => (
                  <li key={sIdx}>• {s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddDeviceModal({ open, onClose, onAddDevice }) {
  const [form, setForm] = useState({
    maker: 'GALAXY',
    name: '',
    tier: 'Middle',
    price: 79800,
    rom: '128, 256',
    ram: 8,
    sdCard: '非対応',
    dimensions: '約153.0 × 72.0 × 8.2 mm',
    weight: 180,
    waterproof: 'IP68 (防水防塵)',
    biometrics: '指紋認証 ＋ 顔認証',
    cpu: 'Snapdragon 7 Gen 4',
    antutuScore: 1440000,
    antutuGpuScore: 340000,
    geekbenchSingle: 1400,
    geekbenchMulti: 4300,
    threeDMarkWLE: 1750,
    threeDMarkStability: 88,
    refreshRate: 120,
    brightness: 2000,
    telephotoZoom: 2.0,
    displayText: '6.5 inch 有機EL (120Hz)',
    carriers: ['docomo', 'au', 'softbank'],
    scoreCpu: 4.0,
    scoreGame: 3.5,
    scoreCamera: 4.0,
    scoreTelephoto: 2.5,
    scoreBattery: 4.5,
    scoreCost: 4.5,
    cameraText: '50MP広角＋超広角（光学手ブレ補正・AI夜景対応）',
    batteryText: '5000mAh大容量 / 急速充電対応',
    osSupportEnd: '2031年頃まで',
    osSupportDetail: 'OS最大3回 / セキュリティ更新 5年間',
    gameText: '120Hz有機EL搭載で日常〜中量級ゲームまで快適',
    otherText: 'IP68防水防塵 / おサイフケータイ対応',
    designStyle: 'galaxy-s',
    bodyColor: '#4f46e5',
    imageUrl: ''
  });

  if (!open) return null;

  const toggleCarrier = (cKey) => {
    setForm((prev) => ({
      ...prev,
      carriers: prev.carriers.includes(cKey)
        ? prev.carriers.filter((c) => c !== cKey)
        : [...prev.carriers, cKey]
    }));
  };

  const applyAutoEstimate = () => {
    const est = estimateCrossOsBenchmarks({
      maker: form.maker,
      brand: form.maker === 'iPhone' ? 'Apple' : form.maker,
      antutuScore: Number(form.antutuScore) || 700000,
      antutuGpuScore: Number(form.antutuGpuScore) || 200000,
      isFoldable: form.designStyle === 'fold-book' || form.designStyle === 'flip-clamshell'
    });
    setForm((prev) => ({
      ...prev,
      geekbenchSingle: est.geekbenchSingle,
      geekbenchMulti: est.geekbenchMulti,
      threeDMarkWLE: est.threeDMarkWLE,
      threeDMarkStability: est.threeDMarkStability
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddDevice(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl border border-slate-200 space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-extrabold text-slate-900">
              新規スマートフォン機種をカタログに追加
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">メーカー / シリーズ</label>
            <select
              value={form.maker}
              onChange={(e) => setForm({ ...form, maker: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
            >
              {MAKERS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="font-bold text-slate-700 block mb-1">機種名 *</label>
            <input
              type="text"
              required
              placeholder="例: Galaxy A58 5G"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">価格ティア</label>
            <select
              value={form.tier}
              onChange={(e) => setForm({ ...form, tier: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
            >
              <option value="Entry">Entry (〜4.5万)</option>
              <option value="Middle">Middle (5〜10万)</option>
              <option value="HighEnd">HighEnd (11〜15万)</option>
              <option value="Flagship">Flagship (16万〜)</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">SIMフリー参考価格 (円)</label>
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 tabular-nums"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">SoC / CPU</label>
            <input
              type="text"
              value={form.cpu}
              onChange={(e) => setForm({ ...form, cpu: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
        </div>

        {/* OS横断ベンチマーク入力 */}
        <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-extrabold text-indigo-950">
              ベンチマーク数値設定（Geekbench 6・3DMark WLE・AnTuTu）
            </span>
            <button
              type="button"
              onClick={applyAutoEstimate}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold text-[11px] hover:bg-indigo-700 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              AnTuTu値からGB6・3DMarkを自動推定
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="font-bold text-slate-700 block mb-0.5">Geekbench 6 Single</label>
              <input
                type="number"
                value={form.geekbenchSingle}
                onChange={(e) => setForm({ ...form, geekbenchSingle: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white tabular-nums"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-0.5">Geekbench 6 Multi</label>
              <input
                type="number"
                value={form.geekbenchMulti}
                onChange={(e) => setForm({ ...form, geekbenchMulti: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white tabular-nums"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-0.5">3DMark WLE (Peak)</label>
              <input
                type="number"
                value={form.threeDMarkWLE}
                onChange={(e) => setForm({ ...form, threeDMarkWLE: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white tabular-nums"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-0.5">3DMark 安定率 (%)</label>
              <input
                type="number"
                min={30}
                max={100}
                value={form.threeDMarkStability}
                onChange={(e) => setForm({ ...form, threeDMarkStability: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white tabular-nums"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-0.5">AnTuTu 総合</label>
              <input
                type="number"
                value={form.antutuScore}
                onChange={(e) => setForm({ ...form, antutuScore: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white tabular-nums"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-0.5">AnTuTu GPU単体</label>
              <input
                type="number"
                value={form.antutuGpuScore}
                onChange={(e) => setForm({ ...form, antutuGpuScore: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">ROM (カンマ区切りGB)</label>
            <input
              type="text"
              value={form.rom}
              onChange={(e) => setForm({ ...form, rom: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">RAM (GB)</label>
            <input
              type="number"
              value={form.ram}
              onChange={(e) => setForm({ ...form, ram: Number(e.target.value) })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">画面Hz</label>
            <select
              value={form.refreshRate}
              onChange={(e) => setForm({ ...form, refreshRate: Number(e.target.value) })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
            >
              <option value={60}>60Hz</option>
              <option value={90}>90Hz</option>
              <option value={120}>120Hz</option>
              <option value={144}>144Hz</option>
              <option value={165}>165Hz</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">重量 (g)</label>
            <input
              type="number"
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">取扱キャリア</label>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(CARRIER_INFO).map((cKey) => {
                const active = form.carriers.includes(cKey);
                return (
                  <button
                    key={cKey}
                    type="button"
                    onClick={() => toggleCarrier(cKey)}
                    className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    {CARRIER_INFO[cKey].label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">本体スタイル</label>
              <select
                value={form.designStyle}
                onChange={(e) => setForm({ ...form, designStyle: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
              >
                <option value="galaxy-s">標準スマホ</option>
                <option value="iphone-pro">Pro 3眼</option>
                <option value="iphone-dual">デュアルカメラ</option>
                <option value="pixel-bar-pro">カメラバー</option>
                <option value="fold-book">横折りFold</option>
                <option value="flip-clamshell">縦折りFlip</option>
                <option value="senior-phone">シニア機</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">画像URL (任意)</label>
              <input
                type="text"
                placeholder="https://..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">電池持ち</label>
            <input
              type="text"
              placeholder="例: 5000mAh / 連続動画最大30時間"
              value={form.batteryText}
              onChange={(e) => setForm({ ...form, batteryText: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">OSサポート終了時期</label>
            <input
              type="text"
              placeholder="例: 2031年頃まで"
              value={form.osSupportEnd}
              onChange={(e) => setForm({ ...form, osSupportEnd: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">OSサポート補足</label>
            <input
              type="text"
              placeholder="例: OS最大3回 / セキュリティ5年"
              value={form.osSupportDetail}
              onChange={(e) => setForm({ ...form, osSupportDetail: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            カタログに登録する
          </button>
        </div>
      </form>
    </div>
  );
}

export function ImageModal({
  device,
  customImage,
  onClose,
  onUploadFile,
  onApplyUrl,
  onResetImage
}) {
  const [urlInput, setUrlInput] = useState(
    customImage && customImage.startsWith('http') ? customImage : ''
  );

  if (!device) return null;
  const officialSource = OFFICIAL_IMAGE_SOURCES[device.id];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-extrabold text-slate-900">
              「{device.name}」の端末画像を差替
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {officialSource && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px] text-slate-600 flex items-center justify-between gap-2">
              <span className="truncate">
                初期画像の出典: <strong className="text-slate-800">{officialSource.sourceLabel}</strong>
              </span>
              <a
                href={officialSource.pageUrl}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-600 hover:underline font-bold shrink-0"
              >
                製品ページ
              </a>
            </div>
          )}

          <label className="block p-3 border-2 border-dashed border-indigo-200 rounded-xl bg-indigo-50/50 hover:bg-indigo-50 cursor-pointer text-center">
            <Upload className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
            <span className="font-bold text-indigo-800 block">
              手元の画像ファイルを選択してアップロード
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                onUploadFile(e);
                onClose();
              }}
              className="hidden"
            />
          </label>

          <div>
            <label className="font-bold text-slate-700 block mb-1">画像URLを指定</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://example.com/phone.png"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300"
              />
              <button
                onClick={() => {
                  onApplyUrl(urlInput);
                  onClose();
                }}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 cursor-pointer"
              >
                適用
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-slate-100">
            <button
              onClick={() => {
                onResetImage();
                onClose();
              }}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-rose-600 font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {officialSource ? '公式画像(初期)に戻す' : '初期のイラストに戻す'}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-slate-200 font-bold text-slate-700 cursor-pointer"
            >
              閉じる
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProposalMemoModal({
  open,
  onClose,
  selectedPlan,
  selectedDevice,
  proposalSummary,
  currentBill,
  includeLimitedDiscount,
  setIncludeLimitedDiscount,
  onClearPlan,
  onClearDevice,
  onGoToPlans,
  onGoToDevices,
  showToast
}) {
  if (!open) return null;

  const numericCurrentBill = Number(currentBill) || 0;
  const is3MonthPlan = Boolean(includeLimitedDiscount && selectedPlan?.is3MonthLimited);

  const buildSingleOrCombinedText = () => {
    if (selectedPlan && selectedDevice && proposalSummary) {
      return buildCustomerMemoText({
        plan: selectedPlan,
        device: selectedDevice,
        proposalSummary,
        currentBill: numericCurrentBill,
        includeLimitedDiscount
      });
    }
    const lines = ['【店頭ご案内・ご提案メモ】', ''];
    if (selectedPlan) {
      const p1 = includeLimitedDiscount ? selectedPlan.firstYearPayment : selectedPlan.monthlyPayment;
      const p2 = includeLimitedDiscount ? selectedPlan.months8To12Payment : selectedPlan.monthlyPayment;
      const firstLabel = is3MonthPlan ? '1〜3カ月目' : '1〜7カ月目';
      const secondLabel = is3MonthPlan ? '4〜12カ月目' : '8〜12カ月目';
      lines.push(`■ おすすめ通信プラン：${selectedPlan.name}（${selectedPlan.carrierStyle?.name || selectedPlan.carrierKey}）`);
      lines.push(`・データ容量：${selectedPlan.dataLabel}`);
      lines.push(`・通話：${selectedPlan.callNote}`);
      lines.push(`・通信料 ${firstLabel}：${p1.toLocaleString()}円/月`);
      lines.push(`・通信料 ${secondLabel}：${p2.toLocaleString()}円/月 / 2年目以降：${selectedPlan.monthlyPayment.toLocaleString()}円/月`);
      if (numericCurrentBill > 0) {
        const diff = numericCurrentBill - p1;
        lines.push(
          diff >= 0
            ? `▶ 現在の月額（約${numericCurrentBill.toLocaleString()}円）より月 約${diff.toLocaleString()}円おトク`
            : `▶ 現在の月額（約${numericCurrentBill.toLocaleString()}円）との差額 +${Math.abs(diff).toLocaleString()}円/月`
        );
      }
      lines.push('');
    }
    if (selectedDevice) {
      lines.push(`■ おすすめ機種：${selectedDevice.name}（${selectedDevice.os}）`);
      lines.push(`・SIMフリー参考価格：${selectedDevice.price.toLocaleString()}円〜（※キャリア実売・返却プログラムにより変動）`);
      lines.push(`・主な特徴：重量${selectedDevice.weight}g / ${selectedDevice.refreshRate}Hz / ${selectedDevice.hasTelephoto ? `光学${selectedDevice.telephotoZoom}倍望遠` : '標準カメラ'}`);
      lines.push(`・電池持ち：★${selectedDevice.scores.battery.toFixed(1)}（${selectedDevice.batteryText}）`);
      lines.push(`・OSサポート目安：${selectedDevice.osSupportEnd}（${selectedDevice.osSupportDetail}）`);
      lines.push(`・OS共通ベンチ：Geekbench 6 単体 ${selectedDevice.geekbenchSingle.toLocaleString()} / 3DMark WLE ${selectedDevice.threeDMarkWLE.toLocaleString()}`);
      lines.push('');
    }
    lines.push('※価格は税込目安です。ご契約種別や最新キャンペーンにより変動します。');
    return lines.join('\n');
  };

  const hasContent = Boolean(selectedPlan || selectedDevice);
  const memoText = hasContent ? buildSingleOrCombinedText() : '';

  const handleCopy = async () => {
    if (!memoText) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(memoText);
      } else {
        throw new Error('fallback');
      }
      showToast('提案メモをコピーしました');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = memoText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('提案メモをコピーしました');
    }
  };

  const handlePrint = () => {
    if (!memoText) return;
    const win = window.open('', '_blank', 'width=720,height=840');
    if (!win) {
      window.print();
      return;
    }
    const escaped = memoText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    win.document.write(`<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<title>ご提案メモ</title>
<style>
  body { font-family: "Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif; color: #0f172a; padding: 28px; max-width: 680px; margin: 0 auto; }
  h1 { font-size: 18px; margin: 0 0 12px 0; padding-bottom: 10px; border-bottom: 2px solid #0f172a; }
  pre { white-space: pre-wrap; font-family: inherit; font-size: 13px; line-height: 1.85; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 18px; }
</style>
</head>
<body>
  <h1>店頭ご案内・ご提案メモ</h1>
  <pre>${escaped}</pre>
</body>
</html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 150);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-xl border border-slate-200 space-y-5">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <h3 className="text-base font-extrabold text-slate-900">商談まとめ・提案メモ</h3>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              店頭での画面提示（お客様のスマホでの写真撮影）・印刷お渡し・スタッフ控えメモにご利用ください
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 選択中のプラン & 端末 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-500 flex items-center gap-1">
                <Wifi className="w-3.5 h-3.5 text-indigo-600" />
                選択中の通信プラン
              </span>
              {selectedPlan && (
                <button
                  type="button"
                  onClick={onClearPlan}
                  className="text-[11px] font-bold text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  解除
                </button>
              )}
            </div>
            {selectedPlan ? (
              <div>
                <div className="font-extrabold text-sm text-slate-900">{selectedPlan.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  {includeLimitedDiscount
                    ? `${selectedPlan.firstYearPayment.toLocaleString()}円/月（通常 ${selectedPlan.monthlyPayment.toLocaleString()}円）`
                    : `${selectedPlan.monthlyPayment.toLocaleString()}円/月`}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-slate-400">未選択</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToPlans();
                  }}
                  className="text-indigo-600 font-bold hover:underline cursor-pointer"
                >
                  プランを選ぶ →
                </button>
              </div>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-500 flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
                選択中の端末
              </span>
              {selectedDevice && (
                <button
                  type="button"
                  onClick={onClearDevice}
                  className="text-[11px] font-bold text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  解除
                </button>
              )}
            </div>
            {selectedDevice ? (
              <div>
                <div className="font-extrabold text-sm text-slate-900">{selectedDevice.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  SIMフリー参考 {selectedDevice.price.toLocaleString()}円〜
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-slate-400">未選択</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToDevices();
                  }}
                  className="text-indigo-600 font-bold hover:underline cursor-pointer"
                >
                  端末を選ぶ →
                </button>
              </div>
            )}
          </div>
        </div>

        {hasContent ? (
          <>
            {selectedPlan && (
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeLimitedDiscount}
                  onChange={(e) => setIncludeLimitedDiscount(e.target.checked)}
                  className="rounded text-indigo-600 cursor-pointer"
                />
                <span>期間限定割・増量OP無料をメモに反映</span>
              </label>
            )}

            <pre className="whitespace-pre-wrap text-xs text-slate-700 font-mono bg-slate-50 p-4 rounded-xl border border-slate-200 leading-relaxed select-all">
              {memoText}
            </pre>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                閉じる
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                印刷する
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                メモをコピー
              </button>
            </div>
          </>
        ) : (
          <div className="bg-slate-50 rounded-xl p-6 text-center text-xs text-slate-500 space-y-3">
            <div>まだ提案対象の通信プラン・端末が選択されていません。</div>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToPlans();
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
              >
                通信プランを選ぶ
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToDevices();
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold cursor-pointer"
              >
                端末を選ぶ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
