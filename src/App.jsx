import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Wifi,
  Smartphone,
  Scale,
  LayoutGrid,
  Table,
  BookOpen
} from 'lucide-react';
import { MAKERS } from './data/carriers.js';
import { INITIAL_SPREADSHEET_ROWS } from './data/plans.js';
import { INITIAL_DEVICES, enrichDeviceSpecs } from './data/devices.js';
import {
  evaluatePlansFromSpreadsheet,
  parseCSVOrTSV,
  normalizeGoogleSheetCsvUrl
} from './utils/planEngine.js';
import {
  scoreDevices,
  buildCombinedProposal
} from './utils/deviceEngine.js';
import { CounterTab } from './components/CounterTab.jsx';
import { PlansTab } from './components/PlansTab.jsx';
import { DevicesTab } from './components/DevicesTab.jsx';
import { CompareTab } from './components/CompareTab.jsx';
import { CatalogTab } from './components/CatalogTab.jsx';
import { SpreadsheetTab } from './components/SpreadsheetTab.jsx';
import { GuideTab } from './components/GuideTab.jsx';
import {
  Toast,
  ConfirmDialog,
  RubricModal,
  AddDeviceModal,
  ImageModal,
  ImportCsvModal
} from './components/Modals.jsx';

const STORAGE_KEY_PLANS = 'sim_custom_plans_v3';
const STORAGE_KEY_SHEET_URL = 'sim_google_sheet_url_v1';
const STORAGE_KEY_DEVICES = 'sim_custom_devices_v9';
const STORAGE_KEY_IMAGES = 'sim_custom_images_v2';

function safeReadStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // サンドボックス環境等でストレージ無効時は無視
  }
}

const DEFAULT_PLAN_STATE = {
  dataGB: null,
  ageGroup: '',
  broadband: 'none',
  denki: 'none',
  docomoYears: 'none',
  familyCarrier: 'none',
  familyCount: 1,
  card: 'none',
  callType: '',
  allowAppCall: true,
  monthlySpend: 0,
  currentBill: '',
  zouryoMode: 'auto',
  upgradeFrom: 'none',
  sbOuchiSumahoWari: false,
  excludedCarriers: [],
  needs: {
    singleFriendly: false,
    storeSupport: false,
    lineFree: false,
    overseas: false,
    dazn: false,
    unext: false
  }
};

const DEFAULT_DEVICE_STATE = {
  gameMode: '',
  cameraMode: '',
  prioBattery: false,
  prioLight: false,
  prioCost: false,
  prioRom: false,
  prioSenior: false,
  prioFoldable: false,
  makers: [...MAKERS],
  syncCarrierWithPlan: true,
  manualCarriers: ['ALL']
};

export default function App() {
  const [activeTab, setActiveTab] = useState('counter');
  const [counterStep, setCounterStep] = useState(1); // 1: 条件ヒアリング, 2: プラン・機種選択, 3: ご提案サマリー
  const [activePersonaId, setActivePersonaId] = useState(null);

  // マスターデータ（スプレッドシートプラン・機種）
  const [spreadsheetRows, setSpreadsheetRows] = useState(() => {
    const saved = safeReadStorage(STORAGE_KEY_PLANS, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_SPREADSHEET_ROWS;
  });

  const [allDevices, setAllDevices] = useState(() => {
    const saved = safeReadStorage(STORAGE_KEY_DEVICES, null);
    if (Array.isArray(saved) && saved.length > 0) {
      return saved.map(enrichDeviceSpecs);
    }
    return INITIAL_DEVICES;
  });

  const [customImages, setCustomImages] = useState(() => {
    const saved = safeReadStorage(STORAGE_KEY_IMAGES, {});
    return saved && typeof saved === 'object' ? saved : {};
  });

  // シミュレーター入力ステート（起動時は初期入力なし）
  const [planState, setPlanState] = useState(DEFAULT_PLAN_STATE);
  const [deviceState, setDeviceState] = useState(DEFAULT_DEVICE_STATE);
  const [includeLimitedDiscount, setIncludeLimitedDiscount] = useState(true);

  // 見積選択対象ID（未一致時はおすすめ1位へフォールバック）
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);

  // 横並び比較（起動時は空、最大10機種）
  const [compareList, setCompareList] = useState([]);

  // スプレッドシート制御
  const [sheetSearch, setSheetSearch] = useState('');
  const [sheetCarrierFilter, setSheetCarrierFilter] = useState('all');
  const [sheetUrl, setSheetUrl] = useState(() => safeReadStorage(STORAGE_KEY_SHEET_URL, '') || '');
  const [syncStatus, setSyncStatus] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  // モーダル・トースト
  const [showRubricModal, setShowRubricModal] = useState(false);
  const [showAddDeviceModal, setShowAddDeviceModal] = useState(false);
  const [showImportCsvModal, setShowImportCsvModal] = useState(false);
  const [editingImageDeviceId, setEditingImageDeviceId] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => setToastMsg(msg);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEY_PLANS, spreadsheetRows);
  }, [spreadsheetRows]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEY_DEVICES, allDevices);
  }, [allDevices]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEY_IMAGES, customImages);
  }, [customImages]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEY_SHEET_URL, sheetUrl);
  }, [sheetUrl]);

  // 1. 通信プラン評価
  const rawEvaluatedPlans = useMemo(
    () => evaluatePlansFromSpreadsheet(spreadsheetRows, planState),
    [spreadsheetRows, planState]
  );

  const evaluatedPlans = useMemo(() => {
    const filtered = rawEvaluatedPlans.filter(
      (p) => !planState.excludedCarriers.includes(p.carrierKey)
    );
    return filtered.sort((a, b) => {
      const scoreA = includeLimitedDiscount ? a.firstYearMatchScore : a.matchScore;
      const scoreB = includeLimitedDiscount ? b.firstYearMatchScore : b.matchScore;
      if (scoreB !== scoreA) return scoreB - scoreA;
      const effA = includeLimitedDiscount ? a.firstYearEffectivePrice : a.effectivePrice;
      const effB = includeLimitedDiscount ? b.firstYearEffectivePrice : b.effectivePrice;
      return effA - effB;
    });
  }, [rawEvaluatedPlans, planState.excludedCarriers, includeLimitedDiscount]);

  const selectedPlan = useMemo(
    () => evaluatedPlans.find((p) => p.id === selectedPlanId) || evaluatedPlans[0] || null,
    [evaluatedPlans, selectedPlanId]
  );

  // 2. 端末スコアリング（選択中プランのキャリアと連動可）
  const activeTargetCarriersForDevice = useMemo(() => {
    if (deviceState.syncCarrierWithPlan && selectedPlan) {
      return [selectedPlan.carrierKey];
    }
    return deviceState.manualCarriers;
  }, [deviceState.syncCarrierWithPlan, deviceState.manualCarriers, selectedPlan]);

  const scoredDevices = useMemo(
    () =>
      scoreDevices(allDevices, {
        selectedMakers: deviceState.makers,
        selectedCarriers: activeTargetCarriersForDevice,
        gameMode: deviceState.gameMode,
        cameraMode: deviceState.cameraMode,
        prioBattery: deviceState.prioBattery,
        prioLight: deviceState.prioLight,
        prioCost: deviceState.prioCost,
        prioRom: deviceState.prioRom,
        prioSenior: deviceState.prioSenior,
        prioFoldable: deviceState.prioFoldable
      }),
    [allDevices, deviceState, activeTargetCarriersForDevice]
  );

  const selectedDevice = useMemo(
    () =>
      scoredDevices.find((d) => d.id === selectedDeviceId) ||
      allDevices.find((d) => d.id === selectedDeviceId) ||
      scoredDevices[0] ||
      allDevices[0] ||
      null,
    [scoredDevices, allDevices, selectedDeviceId]
  );

  // 3. 通信プラン＋端末レンジ ご提案サマリー算出
  const proposalSummary = useMemo(
    () =>
      buildCombinedProposal({
        plan: selectedPlan,
        device: selectedDevice,
        includeLimitedDiscount
      }),
    [selectedPlan, selectedDevice, includeLimitedDiscount]
  );

  // ペルソナ適用 & リセット
  const applyPersona = (persona) => {
    setActivePersonaId(persona.id);
    setPlanState((prev) => ({
      ...prev,
      ...persona.plan,
      excludedCarriers: [],
      zouryoMode: 'auto'
    }));
    setDeviceState((prev) => ({
      ...prev,
      ...persona.device,
      syncCarrierWithPlan: true
    }));
    setSelectedPlanId(null);
    setSelectedDeviceId(null);
    setCounterStep(2);
    showToast(`「${persona.label}」のヒアリング条件を反映しました`);
  };

  const resetAllConditions = () => {
    setActivePersonaId(null);
    setPlanState(DEFAULT_PLAN_STATE);
    setDeviceState(DEFAULT_DEVICE_STATE);
    setIncludeLimitedDiscount(true);
    setSelectedPlanId(null);
    setSelectedDeviceId(null);
    setCounterStep(1);
    showToast('入力条件をすべてクリアしました');
  };

  // 比較リスト操作
  const toggleCompareItem = (deviceId) => {
    setCompareList((prev) => {
      if (prev.includes(deviceId)) {
        showToast('比較表から外しました');
        return prev.filter((id) => id !== deviceId);
      }
      const next = [...prev];
      if (next.length >= 10) {
        next.shift();
        showToast('同時比較は最大10機種です（先頭を入れ替えました）');
      } else {
        showToast(`比較表に追加しました（計${next.length + 1}機種）`);
      }
      return [...next, deviceId];
    });
  };

  const handleLoadPresetCompare = (ids) => {
    const valid = ids.filter((id) => allDevices.some((d) => d.id === id));
    if (valid.length === 0) return;
    setCompareList(valid.slice(0, 10));
    setActiveTab('compare');
    showToast(`${valid.slice(0, 10).length}機種を横並び比較にセットしました`);
  };

  const handleCompareTop10 = () => {
    const ids = scoredDevices.slice(0, 10).map((d) => d.id);
    if (ids.length > 0) {
      setCompareList(ids);
      setActiveTab('compare');
      showToast(`おすすめ上位${ids.length}機種を比較表にセットしました`);
    }
  };

  // 新規機種登録
  const handleAddDevice = (f) => {
    const romArr = String(f.rom)
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n) && n > 0);
    if (romArr.length === 0) romArr.push(128);

    const newId = `custom_${Date.now()}`;
    const newDevice = enrichDeviceSpecs({
      id: newId,
      maker: f.maker,
      brand: f.maker === 'iPhone' ? 'Apple' : f.maker,
      name: f.name.trim() || 'カスタム機種',
      tier: f.tier,
      price: Number(f.price) || 79800,
      rom: romArr,
      ram: Number(f.ram) || 8,
      sdCard: f.sdCard || '非対応',
      cpu: f.cpu || 'Snapdragon',
      antutuScore: Number(f.antutuScore) || 1000000,
      antutuGpuScore: Number(f.antutuGpuScore) || 250000,
      geekbenchSingle: Number(f.geekbenchSingle) || 1200,
      geekbenchMulti: Number(f.geekbenchMulti) || 3500,
      threeDMarkWLE: Number(f.threeDMarkWLE) || 1500,
      threeDMarkStability: Number(f.threeDMarkStability) || 85,
      benchmarkEstimated: false,
      refreshRate: Number(f.refreshRate) || 120,
      brightness: Number(f.brightness) || 2000,
      displayText: f.displayText,
      cameraText: f.cameraText,
      telephotoZoom: Number(f.telephotoZoom) || 2.0,
      hasTelephoto: Number(f.telephotoZoom) >= 2.8,
      batteryText: f.batteryText,
      gameText: f.gameText,
      waterproof: f.waterproof,
      biometrics: f.biometrics,
      felica: '対応 (おサイフケータイ)',
      dimensions: f.dimensions,
      weight: Number(f.weight) || 180,
      otherText: f.otherText,
      carriers: f.carriers,
      scores: {
        cpu: Number(f.scoreCpu) || 4.0,
        game: Number(f.scoreGame) || 3.5,
        camera: Number(f.scoreCamera) || 4.0,
        telephoto: Number(f.scoreTelephoto) || 2.5,
        battery: Number(f.scoreBattery) || 4.5,
        cost: Number(f.scoreCost) || 4.5
      },
      isFoldable: f.designStyle === 'fold-book' || f.designStyle === 'flip-clamshell',
      isSenior: f.maker === 'シニアスマホ' || f.designStyle === 'senior-phone',
      design: {
        style: f.designStyle,
        bodyColor: f.bodyColor || '#4f46e5',
        accentColor: '#94a3b8',
        screenColor: '#0f172a'
      }
    });

    setAllDevices((prev) => [newDevice, ...prev]);
    if (f.imageUrl?.trim()) {
      setCustomImages((prev) => ({ ...prev, [newId]: f.imageUrl.trim() }));
    }
    showToast(`新規端末「${newDevice.name}」を追加しました`);
  };

  // 画像差替操作
  const editingImageDevice = useMemo(
    () => allDevices.find((d) => d.id === editingImageDeviceId) || null,
    [allDevices, editingImageDeviceId]
  );

  const handleUploadImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file || !editingImageDeviceId) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCustomImages((prev) => ({ ...prev, [editingImageDeviceId]: ev.target.result }));
      showToast('アップロード画像を反映しました');
    };
    reader.readAsDataURL(file);
  };

  // Google Sheets CSV 同期
  const handleSyncGoogleSheet = async () => {
    const targetUrl = normalizeGoogleSheetCsvUrl(sheetUrl);
    if (!targetUrl) {
      setSyncStatus('URLを入力してください。');
      return;
    }
    setIsSyncing(true);
    setSyncStatus('スプレッドシートを読み込み中...');
    try {
      const res = await fetch(targetUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const csvText = await res.text();
      const parsed = parseCSVOrTSV(csvText, spreadsheetRows);
      setSpreadsheetRows(parsed);
      setSyncStatus(`同期成功: ${parsed.length}件のプランデータを取り込みました`);
      showToast(`Googleシートから${parsed.length}件同期しました`);
    } catch (err) {
      setSyncStatus(
        `読込失敗: Webに公開設定（CSV出力）になっているか確認してください（${err.message}）。貼付取込も利用可能です。`
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const navItems = [
    { id: 'counter', label: '窓口セット見積', icon: Calculator },
    {
      id: 'plans',
      label: evaluatedPlans.length > 0 ? `プラン詳細 (${evaluatedPlans.length})` : 'プラン詳細',
      icon: Wifi
    },
    { id: 'devices', label: '端末診断', icon: Smartphone },
    {
      id: 'compare',
      label: compareList.length > 0 ? `OS横断比較 (${compareList.length})` : 'OS横断比較',
      icon: Scale
    },
    { id: 'catalog', label: '全機種一覧', icon: LayoutGrid },
    { id: 'spreadsheet', label: 'プランマスター', icon: Table },
    { id: 'guide', label: 'ガイド', icon: BookOpen }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/80 text-slate-900">
      {/* ヘッダー */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
                <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-900 truncate">
                  携帯販売員ナビゲーター
                </h1>
                <span className="text-[11px] font-medium text-slate-400">
                  {spreadsheetRows.length}プラン ・ {allDevices.length}機種
                </span>
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {navItems.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* メインワークスペース */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'counter' && (
          <CounterTab
            step={counterStep}
            setStep={setCounterStep}
            planState={planState}
            setPlanState={setPlanState}
            evaluatedPlans={evaluatedPlans}
            selectedPlan={selectedPlan}
            selectedPlanId={selectedPlan?.id}
            setSelectedPlanId={setSelectedPlanId}
            deviceState={deviceState}
            setDeviceState={setDeviceState}
            scoredDevices={scoredDevices}
            selectedDevice={selectedDevice}
            selectedDeviceId={selectedDevice?.id}
            setSelectedDeviceId={setSelectedDeviceId}
            customImages={customImages}
            openImageModal={(id) => setEditingImageDeviceId(id)}
            compareList={compareList}
            toggleCompareItem={toggleCompareItem}
            proposalSummary={proposalSummary}
            includeLimitedDiscount={includeLimitedDiscount}
            setIncludeLimitedDiscount={setIncludeLimitedDiscount}
            activePersonaId={activePersonaId}
            applyPersona={applyPersona}
            resetAllConditions={resetAllConditions}
            onNavigateTab={setActiveTab}
            onOpenRubric={() => setShowRubricModal(true)}
            showToast={showToast}
          />
        )}

        {activeTab === 'plans' && (
          <PlansTab
            planState={planState}
            setPlanState={setPlanState}
            evaluatedPlans={evaluatedPlans}
            rawEvaluatedCount={rawEvaluatedPlans.length}
            selectedPlanId={selectedPlan?.id}
            setSelectedPlanId={setSelectedPlanId}
            includeLimitedDiscount={includeLimitedDiscount}
            setIncludeLimitedDiscount={setIncludeLimitedDiscount}
            onOpenSpreadsheetForPlan={(planName) => {
              setSheetSearch(planName);
              setSheetCarrierFilter('all');
              setActiveTab('spreadsheet');
            }}
            onSelectForCounter={(id) => {
              setSelectedPlanId(id);
              setCounterStep(3);
              setActiveTab('counter');
            }}
            onGoToHearing={() => {
              setCounterStep(1);
              setActiveTab('counter');
            }}
            showToast={showToast}
          />
        )}

        {activeTab === 'devices' && (
          <DevicesTab
            allDevices={allDevices}
            scoredDevices={scoredDevices}
            deviceState={deviceState}
            setDeviceState={setDeviceState}
            selectedDeviceId={selectedDevice?.id}
            setSelectedDeviceId={setSelectedDeviceId}
            customImages={customImages}
            openImageModal={(id) => setEditingImageDeviceId(id)}
            compareList={compareList}
            toggleCompareItem={toggleCompareItem}
            onCompareTop10={handleCompareTop10}
            onLoadPresetCompare={handleLoadPresetCompare}
            onOpenRubric={() => setShowRubricModal(true)}
            onSelectForCounter={(id) => {
              setSelectedDeviceId(id);
              setCounterStep(selectedPlan ? 3 : 2);
              setActiveTab('counter');
            }}
            showToast={showToast}
          />
        )}

        {activeTab === 'compare' && (
          <CompareTab
            allDevices={allDevices}
            compareList={compareList}
            setCompareList={setCompareList}
            customImages={customImages}
            selectedDeviceId={selectedDevice?.id}
            onSelectForCounter={(id) => {
              setSelectedDeviceId(id);
              setCounterStep(selectedPlan ? 3 : 2);
              setActiveTab('counter');
            }}
            onOpenRubric={() => setShowRubricModal(true)}
            showToast={showToast}
          />
        )}

        {activeTab === 'catalog' && (
          <CatalogTab
            allDevices={allDevices}
            customImages={customImages}
            openImageModal={(id) => setEditingImageDeviceId(id)}
            compareList={compareList}
            toggleCompareItem={toggleCompareItem}
            selectedDeviceId={selectedDevice?.id}
            onSelectForCounter={(id) => {
              setSelectedDeviceId(id);
              setCounterStep(selectedPlan ? 3 : 2);
              setActiveTab('counter');
            }}
            onOpenAddModal={() => setShowAddDeviceModal(true)}
            onDeleteCustomDevice={(id, name) =>
              setConfirmDialog({
                title: 'カスタム機種の削除',
                message: `登録した端末「${name}」をカタログから削除しますか？`,
                confirmLabel: '削除する',
                onConfirm: () => {
                  setAllDevices((prev) => prev.filter((d) => d.id !== id));
                  setCompareList((prev) => prev.filter((c) => c !== id));
                  showToast(`「${name}」を削除しました`);
                }
              })
            }
            onResetDevices={() =>
              setConfirmDialog({
                title: '機種データを初期化',
                message: '追加・編集した端末を初期49機種＋初期ベンチマーク状態に戻しますか？',
                confirmLabel: '初期化する',
                onConfirm: () => {
                  setAllDevices(INITIAL_DEVICES);
                  setCustomImages({});
                  showToast('端末カタログを初期49機種に戻しました');
                }
              })
            }
            showToast={showToast}
          />
        )}

        {activeTab === 'spreadsheet' && (
          <SpreadsheetTab
            spreadsheetRows={spreadsheetRows}
            setSpreadsheetRows={setSpreadsheetRows}
            sheetSearch={sheetSearch}
            setSheetSearch={setSheetSearch}
            sheetCarrierFilter={sheetCarrierFilter}
            setSheetCarrierFilter={setSheetCarrierFilter}
            sheetUrl={sheetUrl}
            setSheetUrl={setSheetUrl}
            onSyncGoogleSheet={handleSyncGoogleSheet}
            syncStatus={syncStatus}
            isSyncing={isSyncing}
            onOpenImportCsv={() => setShowImportCsvModal(true)}
            onResetSpreadsheet={() =>
              setConfirmDialog({
                title: 'プランマスターを初期化',
                message: `現在編集中のプランデータを破棄し、初期 ${INITIAL_SPREADSHEET_ROWS.length} 件に戻しますか？`,
                confirmLabel: '初期状態に戻す',
                onConfirm: () => {
                  setSpreadsheetRows(INITIAL_SPREADSHEET_ROWS);
                  showToast('プランマスターを初期状態に戻しました');
                }
              })
            }
            showToast={showToast}
          />
        )}

        {activeTab === 'guide' && (
          <GuideTab
            allDevices={allDevices}
            onLoadPresetCompare={handleLoadPresetCompare}
          />
        )}
      </main>

      {/* モーダル群 */}
      <RubricModal open={showRubricModal} onClose={() => setShowRubricModal(false)} />
      <AddDeviceModal
        open={showAddDeviceModal}
        onClose={() => setShowAddDeviceModal(false)}
        onAddDevice={handleAddDevice}
      />
      <ImageModal
        device={editingImageDevice}
        customImage={editingImageDevice ? customImages[editingImageDevice.id] : ''}
        onClose={() => setEditingImageDeviceId(null)}
        onUploadFile={handleUploadImageFile}
        onApplyUrl={(url) => {
          if (!url.trim() || !editingImageDeviceId) return;
          setCustomImages((prev) => ({ ...prev, [editingImageDeviceId]: url.trim() }));
          showToast('画像URLを反映しました');
        }}
        onResetImage={() => {
          if (!editingImageDeviceId) return;
          setCustomImages((prev) => {
            const copy = { ...prev };
            delete copy[editingImageDeviceId];
            return copy;
          });
          showToast('初期イラストに戻しました');
        }}
      />
      <ImportCsvModal
        open={showImportCsvModal}
        onClose={() => setShowImportCsvModal(false)}
        onImport={(text) => {
          const parsed = parseCSVOrTSV(text, spreadsheetRows);
          setSpreadsheetRows(parsed);
          showToast(`CSV/TSVから ${parsed.length} 件のプランを取り込みました`);
        }}
      />
      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
      <Toast message={toastMsg} />
    </div>
  );
}
