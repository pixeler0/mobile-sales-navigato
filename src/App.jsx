import React, { useEffect, useMemo, useState } from 'react';
import {
  Wifi,
  Smartphone,
  Scale,
  LayoutGrid,
  BookOpen,
  FileText,
  Laptop,
  Cpu
} from 'lucide-react';
import { MAKERS } from './data/carriers.js';
import { INITIAL_SPREADSHEET_ROWS } from './data/plans.js';
import { INITIAL_DEVICES, enrichDeviceSpecs } from './data/devices.js';
import { LAPTOP_CPUS, LAPTOP_MAKERS } from './data/laptops.js';
import { evaluatePlansFromSpreadsheet } from './utils/planEngine.js';
import {
  scoreDevices,
  buildCombinedProposal
} from './utils/deviceEngine.js';
import { DEFAULT_PC_STATE } from './utils/laptopEngine.js';
import { PlansTab } from './components/PlansTab.jsx';
import { DevicesTab } from './components/DevicesTab.jsx';
import { CompareTab } from './components/CompareTab.jsx';
import { CatalogTab } from './components/CatalogTab.jsx';
import { GuideTab } from './components/GuideTab.jsx';
import { PcDiagnoseTab } from './components/PcDiagnoseTab.jsx';
import { PcCpuTab } from './components/PcCpuTab.jsx';
import { PcCompareTab } from './components/PcCompareTab.jsx';
import { PcGuideTab } from './components/PcGuideTab.jsx';
import {
  Toast,
  ConfirmDialog,
  RubricModal,
  AddDeviceModal,
  ImageModal,
  ProposalMemoModal
} from './components/Modals.jsx';

const STORAGE_KEY_DEVICES = 'sim_custom_devices_v14';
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
  syncCarrierWithPlan: false,
  manualCarriers: ['ALL']
};

export default function App() {
  const [appMode, setAppMode] = useState('mobile');
  const [activeTab, setActiveTab] = useState('plans');
  const [pcActiveTab, setPcActiveTab] = useState('pc-diagnose');
  const [pcState, setPcState] = useState(DEFAULT_PC_STATE);
  const [pcPopItems, setPcPopItems] = useState([]);

  // 機種マスターデータ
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

  // 提案メモ用の選択対象ID
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);

  // 横並び比較（起動時は空、最大10機種）
  const [compareList, setCompareList] = useState([]);

  // モーダル・トースト
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [showRubricModal, setShowRubricModal] = useState(false);
  const [showAddDeviceModal, setShowAddDeviceModal] = useState(false);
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
    safeWriteStorage(STORAGE_KEY_DEVICES, allDevices);
  }, [allDevices]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEY_IMAGES, customImages);
  }, [customImages]);

  // 1. 通信プラン評価
  const rawEvaluatedPlans = useMemo(
    () => evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, planState),
    [planState]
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

  // 2. 端末スコアリング（独立または選択プランキャリア連動）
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
    () => (selectedDeviceId ? allDevices.find((d) => d.id === selectedDeviceId) || null : null),
    [allDevices, selectedDeviceId]
  );

  // 3. 提案メモ用サマリー算出（プラン＋端末の両方があるとき）
  const proposalSummary = useMemo(
    () =>
      selectedPlan && selectedDevice
        ? buildCombinedProposal({
            plan: selectedPlan,
            device: selectedDevice,
            includeLimitedDiscount
          })
        : null,
    [selectedPlan, selectedDevice, includeLimitedDiscount]
  );

  const resetPlanConditions = () => {
    setPlanState(DEFAULT_PLAN_STATE);
    setIncludeLimitedDiscount(true);
    setSelectedPlanId(null);
    showToast('プラン条件をすべてクリアしました');
  };

  const resetDeviceConditions = () => {
    setDeviceState(DEFAULT_DEVICE_STATE);
    setSelectedDeviceId(null);
    showToast('端末条件をすべてクリアしました');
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
      osSupportEnd: f.osSupportEnd?.trim() || '',
      osSupportDetail: f.osSupportDetail?.trim() || '',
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

  const proposalCount = (selectedPlan ? 1 : 0) + (selectedDevice ? 1 : 0);

  const mobileNavItems = [
    {
      id: 'plans',
      label: evaluatedPlans.length > 0 ? `通信プラン (${evaluatedPlans.length})` : '通信プラン',
      icon: Wifi
    },
    { id: 'devices', label: '端末診断', icon: Smartphone },
    {
      id: 'compare',
      label: compareList.length > 0 ? `端末比較 (${compareList.length})` : '端末比較',
      icon: Scale
    },
    { id: 'catalog', label: '全機種一覧', icon: LayoutGrid },
    { id: 'guide', label: 'ガイド', icon: BookOpen }
  ];

  const pcNavItems = [
    { id: 'pc-diagnose', label: 'PC診断', icon: Laptop },
    { id: 'pc-cpu', label: `CPU比較 (${LAPTOP_CPUS.length})`, icon: Cpu },
    {
      id: 'pc-compare',
      label: pcPopItems.length > 0 ? `店頭POP比較 (${pcPopItems.length})` : '店頭POP比較',
      icon: Scale
    },
    { id: 'pc-guide', label: `PCガイド・${LAPTOP_MAKERS.length}メーカー`, icon: BookOpen }
  ];

  const navItems = appMode === 'mobile' ? mobileNavItems : pcNavItems;
  const currentTabId = appMode === 'mobile' ? activeTab : pcActiveTab;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/80 text-slate-900">
      {/* ヘッダー */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                {appMode === 'mobile' ? (
                  <Smartphone className="w-4 h-4" />
                ) : (
                  <Laptop className="w-4 h-4" />
                )}
              </div>
              <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
                <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-900 truncate">
                  Computer Navigator（コンナビ）
                </h1>
                <span className="text-[11px] font-medium text-slate-400">
                  {appMode === 'mobile'
                    ? `${INITIAL_SPREADSHEET_ROWS.length}プラン ・ ${allDevices.length}機種`
                    : `主要CPU ${LAPTOP_CPUS.length}種 ・ ${LAPTOP_MAKERS.length}メーカー`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {/* スマホ / ノートPC モード切替 */}
              <div
                className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200"
                role="tablist"
                aria-label="カテゴリ切替"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={appMode === 'mobile'}
                  onClick={() => setAppMode('mobile')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 transition cursor-pointer ${
                    appMode === 'mobile'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>スマホ・通信</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={appMode === 'pc'}
                  onClick={() => setAppMode('pc')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1 transition cursor-pointer ${
                    appMode === 'pc'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>ノートPC</span>
                </button>
              </div>

              <a
                href="./usage-guide.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
                title="実画面 使い方ガイド（PDF）を新しいタブで開く"
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>使い方PDF</span>
              </a>

              {appMode === 'mobile' && (
                <button
                  type="button"
                  onClick={() => setShowProposalModal(true)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                    proposalCount > 0
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                      : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>提案メモ</span>
                  {proposalCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">
                      {proposalCount}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {navItems.map((tab) => {
              const Icon = tab.icon;
              const active = currentTabId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    appMode === 'mobile' ? setActiveTab(tab.id) : setPcActiveTab(tab.id)
                  }
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer ${
                    active
                      ? appMode === 'pc'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-900 text-white shadow-xs'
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
        {appMode === 'mobile' && activeTab === 'plans' && (
          <PlansTab
            planState={planState}
            setPlanState={setPlanState}
            evaluatedPlans={evaluatedPlans}
            rawEvaluatedCount={rawEvaluatedPlans.length}
            selectedPlanId={selectedPlan?.id}
            setSelectedPlanId={setSelectedPlanId}
            includeLimitedDiscount={includeLimitedDiscount}
            setIncludeLimitedDiscount={setIncludeLimitedDiscount}
            onResetPlanConditions={resetPlanConditions}
            onOpenProposalMemo={() => setShowProposalModal(true)}
            showToast={showToast}
          />
        )}

        {appMode === 'mobile' && activeTab === 'devices' && (
          <DevicesTab
            allDevices={allDevices}
            scoredDevices={scoredDevices}
            deviceState={deviceState}
            setDeviceState={setDeviceState}
            selectedPlan={selectedPlan}
            selectedDeviceId={selectedDeviceId}
            setSelectedDeviceId={setSelectedDeviceId}
            customImages={customImages}
            openImageModal={(id) => setEditingImageDeviceId(id)}
            compareList={compareList}
            toggleCompareItem={toggleCompareItem}
            onResetDeviceConditions={resetDeviceConditions}
            onCompareTop10={handleCompareTop10}
            onLoadPresetCompare={handleLoadPresetCompare}
            onOpenRubric={() => setShowRubricModal(true)}
            onOpenProposalMemo={() => setShowProposalModal(true)}
            showToast={showToast}
          />
        )}

        {appMode === 'mobile' && activeTab === 'compare' && (
          <CompareTab
            allDevices={allDevices}
            compareList={compareList}
            setCompareList={setCompareList}
            customImages={customImages}
            selectedDeviceId={selectedDeviceId}
            onSelectForCounter={(id) => {
              setSelectedDeviceId(id);
              setShowProposalModal(true);
            }}
            onOpenRubric={() => setShowRubricModal(true)}
            showToast={showToast}
          />
        )}

        {appMode === 'mobile' && activeTab === 'catalog' && (
          <CatalogTab
            allDevices={allDevices}
            customImages={customImages}
            openImageModal={(id) => setEditingImageDeviceId(id)}
            compareList={compareList}
            toggleCompareItem={toggleCompareItem}
            selectedDeviceId={selectedDeviceId}
            onSelectForCounter={(id) => {
              setSelectedDeviceId(id);
              setShowProposalModal(true);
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
                  if (selectedDeviceId === id) setSelectedDeviceId(null);
                  showToast(`「${name}」を削除しました`);
                }
              })
            }
            onResetDevices={() =>
              setConfirmDialog({
                title: '機種データを初期化',
                message: `追加・編集した端末を初期${INITIAL_DEVICES.length}機種＋初期ベンチマーク状態に戻しますか？`,
                confirmLabel: '初期化する',
                onConfirm: () => {
                  setAllDevices(INITIAL_DEVICES);
                  setCustomImages({});
                  showToast(`端末カタログを初期${INITIAL_DEVICES.length}機種に戻しました`);
                }
              })
            }
            showToast={showToast}
          />
        )}

        {appMode === 'mobile' && activeTab === 'guide' && (
          <GuideTab
            allDevices={allDevices}
            onLoadPresetCompare={handleLoadPresetCompare}
          />
        )}

        {appMode === 'pc' && pcActiveTab === 'pc-diagnose' && (
          <PcDiagnoseTab
            pcState={pcState}
            setPcState={setPcState}
            onResetPcState={() => {
              setPcState(DEFAULT_PC_STATE);
              showToast('ノートPC条件をリセットしました');
            }}
            onJumpToTab={(tabId) => setPcActiveTab(tabId)}
            showToast={showToast}
          />
        )}

        {appMode === 'pc' && pcActiveTab === 'pc-cpu' && <PcCpuTab />}

        {appMode === 'pc' && pcActiveTab === 'pc-compare' && (
          <PcCompareTab
            popItems={pcPopItems}
            setPopItems={setPcPopItems}
            showToast={showToast}
          />
        )}

        {appMode === 'pc' && pcActiveTab === 'pc-guide' && <PcGuideTab />}
      </main>

      {/* モーダル群 */}
      <ProposalMemoModal
        open={showProposalModal}
        onClose={() => setShowProposalModal(false)}
        selectedPlan={selectedPlan}
        selectedDevice={selectedDevice}
        proposalSummary={proposalSummary}
        currentBill={planState.currentBill}
        includeLimitedDiscount={includeLimitedDiscount}
        setIncludeLimitedDiscount={setIncludeLimitedDiscount}
        onClearPlan={() => {
          setSelectedPlanId(null);
          setPlanState((p) => ({ ...p, dataGB: null }));
        }}
        onClearDevice={() => setSelectedDeviceId(null)}
        onGoToPlans={() => setActiveTab('plans')}
        onGoToDevices={() => setActiveTab('devices')}
        showToast={showToast}
      />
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
      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
      <Toast message={toastMsg} />
    </div>
  );
}
