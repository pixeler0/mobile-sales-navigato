import { PLAN_TO_DEVICE_HANDLING, CARRIER_INFO, TIER_INFO } from '../data/carriers.js';

/**
 * キャリア互換判定（通信プラン側キャリア配列、または全9キャリアに対応）
 */
export function evaluateCarrierHandling(device, selectedCarriers = ['ALL']) {
  if (!selectedCarriers || selectedCarriers.length === 0 || selectedCarriers.includes('ALL')) {
    return { status: 'direct', label: '全キャリア/SIMフリー対象', isCompatible: true };
  }

  // 直接店頭取り扱いがあるか（5大取扱チャネル: docomo, au, softbank, ymobile, uq）
  if (selectedCarriers.some((c) => device.carriers.includes(c))) {
    return { status: 'direct', label: '店頭直接取扱あり', isCompatible: true };
  }

  // 親キャリアまたはSIMフリー互換チェック（ahamo / povo / linemo / uq / ymobile / rakuten 等）
  const compatNotes = [];
  for (const planCarrier of selectedCarriers) {
    const rule = PLAN_TO_DEVICE_HANDLING[planCarrier];
    if (!rule) continue;
    if (rule.parent.some((p) => device.carriers.includes(p))) {
      compatNotes.push(rule.note);
    }
  }

  if (compatNotes.length > 0) {
    return {
      status: 'parent_or_online',
      label: compatNotes[0],
      isCompatible: true
    };
  }

  // 楽天・SIMフリー利用または非取扱警告
  if (selectedCarriers.includes('rakuten')) {
    return {
      status: 'simfree',
      label: 'SIMフリー/各社版持込で楽天モバイル利用可',
      isCompatible: true
    };
  }

  return {
    status: 'external_only',
    label: `選択キャリアでは直接販売なし（SIMフリー版の持ち込み利用が必要）`,
    isCompatible: false
  };
}

/**
 * OS横断ベンチマーク等級（Geekbench 6 + 3DMark WLE + Sustainedベース）
 */
export function getBenchmarkGrade(device) {
  const wle = device.threeDMarkWLE || 1000;
  const sustained = device.threeDMarkSustained || Math.round(wle * ((device.threeDMarkStability || 80) / 100));
  const gbSingle = device.geekbenchSingle || 1000;

  if (wle >= 5500 && sustained >= 3200) {
    return { grade: 'SS', label: '最高峰3Dゲーム機', badgeClass: 'bg-amber-500 text-slate-950' };
  }
  if (wle >= 3500) {
    return { grade: 'S', label: '3Dゲーム高画質快適', badgeClass: 'bg-indigo-600 text-white' };
  }
  if (wle >= 2500 || gbSingle >= 2400) {
    return { grade: 'A', label: '中〜高画質＆AI爆速', badgeClass: 'bg-sky-600 text-white' };
  }
  if (wle >= 800 || gbSingle >= 1000) {
    return { grade: 'B', label: '普段使い・軽量ゲーム向き', badgeClass: 'bg-emerald-600 text-white' };
  }
  return { grade: 'C', label: '通話・LINE・動画向き', badgeClass: 'bg-slate-600 text-white' };
}

/**
 * OS横断対応 端末マッチング＆スコアリングエンジン
 * 3DMark Wild Life Extreme（Peak & Sustained）、Geekbench 6（Single / Multi）、
 * リフレッシュレート、光学望遠、キャリア互換性、折りたたみ・シニア特性を総合判定
 */
export function scoreDevices(devices, options) {
  const {
    selectedMakers,
    selectedCarriers = ['ALL'],
    gameMode = 'light',
    cameraMode = 'good',
    prioBattery = true,
    prioLight = false,
    prioCost = true,
    prioRom = false,
    prioSenior = false,
    prioFoldable = false
  } = options;

  const list = devices
    .filter((d) => !selectedMakers || selectedMakers.length === 0 || selectedMakers.includes(d.maker))
    .map((d) => {
      let earned = 10;
      let possible = 10;
      let maxCap = 98;
      let penalty = 0;
      const reasons = [];
      const warnings = [];

      const gpuScore = d.antutuGpuScore || Math.round((d.antutuScore || 600000) * 0.25);
      const wle = d.threeDMarkWLE || 1000;
      const stability = d.threeDMarkStability || 80;
      const sustainedWLE = d.threeDMarkSustained || Math.round(wle * (stability / 100));
      const gbSingle = d.geekbenchSingle || 1000;
      const gbMulti = d.geekbenchMulti || 2800;

      const isFold = Boolean(
        d.isFoldable ||
          (d.design && (d.design.style === 'fold-book' || d.design.style === 'flip-clamshell'))
      );

      // 1. キャリア取扱・互換判定
      const carrierStatus = evaluateCarrierHandling(d, selectedCarriers);
      possible += 14;
      if (carrierStatus.status === 'direct') {
        earned += 14;
      } else if (carrierStatus.status === 'parent_or_online' || carrierStatus.status === 'simfree') {
        earned += 10;
        reasons.push(carrierStatus.label);
      } else {
        maxCap = Math.min(maxCap, 64);
        penalty += 14;
        warnings.push(carrierStatus.label);
      }

      // 2. 折りたたみ判定
      if (isFold) {
        if (prioFoldable) {
          possible += 12;
          earned += 12;
          reasons.push('大画面・コンパクト収納が可能な折りたたみモデル');
        } else {
          maxCap = Math.min(maxCap, 54);
          penalty += 30;
          warnings.push('特殊形状（折りたたみ機）のため通常診断では評価を抑制中');
        }
      } else if (prioFoldable) {
        possible += 12;
        earned += 3;
      }

      // 3. シニア向け判定
      if (prioSenior) {
        possible += 28;
        if (d.maker === 'シニアスマホ' || d.isSenior) {
          earned += 28;
          reasons.push('専用物理ボタン・大きな文字・迷惑電話対策搭載のシニア安心モデル');
        } else if (
          d.otherText.includes('かんたん') ||
          d.otherText.includes('丸洗い') ||
          d.otherText.includes('耐衝撃')
        ) {
          earned += 13;
          reasons.push('高耐久・かんたんモード対応で安心');
        } else {
          maxCap = Math.min(maxCap, 65);
          penalty += 14;
        }
      } else if (d.maker === 'シニアスマホ' || d.isSenior) {
        maxCap = Math.min(maxCap, 55);
        penalty += 24;
      }

      // 4. ゲーム実力判定（iOS / Android完全共通：3DMark WLE + 安定率 + GB6 + Hz）
      if (gameMode) {
        possible += 24;
        if (gameMode === 'none') {
          if (d.tier === 'Entry' || d.tier === 'Middle') {
            earned += 21 + Math.min(3, (d.scores.battery / 5) * 1.5 + (d.scores.cost / 5) * 1.5);
            reasons.push(`日常SNS・動画に最適（GB6単体 ${gbSingle.toLocaleString()} / 省電力重視）`);
          } else if (d.tier === 'HighEnd') {
            earned += 12;
          } else {
            earned += 4;
            penalty += 8;
            warnings.push('連絡・動画中心の用途にはオーバースペック（高価格帯クラス）');
          }
        } else if (gameMode === 'light') {
          if (wle >= 700 && wle <= 4600 && gbSingle >= 900) {
            const tierFit =
              d.tier === 'Middle' ? 3 : d.tier === 'Entry' ? 2.5 : d.tier === 'HighEnd' ? 1.5 : 0;
            earned += 19 + tierFit + Math.min(2, (d.scores.battery / 5) * 2);
            reasons.push(`普段使い〜中量級ゲームが快適（GB6 ${gbSingle.toLocaleString()} / WLE ${wle.toLocaleString()}）`);
          } else if (wle > 4600) {
            earned += d.tier === 'Flagship' ? 13 : 16;
          } else if (wle >= 500 || gbSingle >= 750) {
            earned += 12;
          } else {
            earned += 4;
            maxCap = Math.min(maxCap, 68);
            warnings.push(`3DMark WLE（${wle.toLocaleString()}点）が低く中量級ゲーム以上では重くなる可能性`);
          }
        } else if (gameMode === 'heavy') {
          if (wle >= 3200 && sustainedWLE >= 2300 && (d.refreshRate || 60) >= 120) {
            earned += 18 + Math.min(6, (wle / 7500) * 4 + (sustainedWLE / 5500) * 2);
            reasons.push(`3Dゲーム快適（3DMark WLE ${wle.toLocaleString()}・持続${sustainedWLE.toLocaleString()} / ${d.refreshRate}Hz）`);
          } else if (wle >= 2500) {
            earned += 13 + Math.min(4, (wle / 5000) * 3 + (gbSingle / 4000) * 1);
            if ((d.refreshRate || 60) < 120) {
              reasons.push(`3DMark WLE ${wle.toLocaleString()}点の高GPU性能（画面は60Hz上限のため最大60fps）`);
              warnings.push('GPU実力は高いもののリフレッシュレートが60Hz上限（ヌルヌル感は120Hz機が上）');
            } else if (stability < 63) {
              warnings.push(`連続高負荷時の維持率が${stability}%と下がりやすいため長時間の最高設定プレイは注意`);
            } else {
              reasons.push(`3Dゲーム中〜高画質に対応（3DMark WLE ${wle.toLocaleString()} / GB6 ${gbSingle.toLocaleString()}）`);
            }
          } else if (wle >= 1400) {
            earned += 8;
            maxCap = Math.min(maxCap, 72);
            warnings.push(`見かけの総合点は高めでも3DMark WLEは${wle.toLocaleString()}点（ミドル級）のため重い3Dは中画質目安`);
          } else {
            earned += 2;
            maxCap = Math.min(maxCap, 48);
            warnings.push(`3DMark WLEが${wle.toLocaleString()}点と不足しており重い3Dゲーム（原神/FPS等）には不向き`);
          }
        } else if (gameMode === 'pro') {
          if (wle >= 5000 && sustainedWLE >= 3200 && (d.refreshRate || 60) >= 120 && !isFold && stability >= 58) {
            earned += 16 + Math.min(8, (wle / 7600) * 4.5 + (sustainedWLE / 5500) * 3.5);
            reasons.push(
              `ガチ3Dゲーム対応（3DMark WLE ${wle.toLocaleString()}・安定${stability}% / GB6単体 ${gbSingle.toLocaleString()}）`
            );
          } else if (wle >= 4500 && (d.refreshRate || 60) >= 120) {
            earned += 12 + Math.min(3, (sustainedWLE / 4500) * 3);
            if (isFold || stability < 62) {
              warnings.push(
                `3DMark初期スコア(${wle.toLocaleString()})は強力ですが、薄型・折りたたみ構造により安定率${stability}%へ熱制限がかかります`
              );
            } else {
              warnings.push(`最高画質ガチ勢には持続性能(${sustainedWLE.toLocaleString()})または冷却が上位機より控えめ`);
            }
          } else {
            earned += 2;
            maxCap = Math.min(maxCap, 52);
            warnings.push(
              `最高設定ガチプレイには3DMark WLE（現在${wle.toLocaleString()}・持続${sustainedWLE.toLocaleString()}）または120Hz冷却余裕が不足`
            );
          }
        }
      }

      // 5. カメラ・光学望遠判定
      const teleScore = d.scores.telephoto || (d.hasTelephoto ? 4.5 : 2.5);
      if (cameraMode) {
        possible += 20;
        if (cameraMode === 'basic') {
          earned += 10 + (d.scores.cost / 5) * 6 + (d.scores.camera / 5) * 4;
        } else if (cameraMode === 'good') {
          earned += 4 + (d.scores.camera / 5) * 16;
          if (d.scores.camera >= 4.0) {
            reasons.push('暗所・人物・日常スナップに強い高画質メインカメラ');
          }
        } else if (cameraMode === 'telephoto') {
          if (d.hasTelephoto && d.telephotoZoom >= 3.0) {
            earned += 11 + (teleScore / 5) * 6 + (d.scores.camera / 5) * 3;
            reasons.push(`専用の光学${d.telephotoZoom}倍望遠レンズ搭載（望遠★${teleScore.toFixed(1)}）`);
          } else if (d.hasTelephoto) {
            earned += 9 + (teleScore / 5) * 5;
            reasons.push(`専用光学${d.telephotoZoom}倍望遠カメラ搭載`);
          } else {
            earned += 2;
            maxCap = Math.min(maxCap, 64);
            warnings.push('専用の光学望遠カメラが非搭載（メインカメラのクロップ/デジタルズームのみ）');
          }
        }
      }

      // 未指定時のニュートラル総合バランス評価
      if (!gameMode && !cameraMode) {
        possible += 20;
        earned +=
          ((d.scores.cpu + d.scores.camera + d.scores.battery + d.scores.cost) / 20) * 20;
      }

      // 6. 重点チェックポイント
      if (prioBattery) {
        possible += 14;
        earned += (d.scores.battery / 5) * 14;
        if (d.scores.battery >= 4.5) reasons.push('トップクラスの電池持ち・長寿命');
      }
      if (prioLight) {
        possible += 12;
        if (d.weight <= 165) {
          earned += 12;
          reasons.push(`約${d.weight}gの軽量ボディで片手操作も快適`);
        } else if (d.weight <= 180) {
          earned += 9.5 + ((180 - d.weight) / 15) * 1.5;
          reasons.push(`約${d.weight}gの軽量ボディで片手操作も快適`);
        } else if (d.weight <= 198) {
          earned += 5;
        } else if (d.weight < 215) {
          earned += 2;
        } else {
          penalty += 5;
        }
      }
      if (prioCost) {
        possible += 18;
        const classBoost =
          d.tier === 'Entry' || d.tier === 'Middle' ? 3 : d.tier === 'HighEnd' ? 1.5 : 0;
        earned += (d.scores.cost / 5) * 15 + classBoost;
      }
      if (prioRom) {
        possible += 8;
        if (d.rom.some((r) => r >= 512)) {
          earned += 8;
        } else if (d.rom.some((r) => r >= 256)) {
          earned += 6.5;
        } else {
          earned += 1;
          maxCap = Math.min(maxCap, 60);
          warnings.push('ROM 256GB以上の大容量モデル設定なし');
        }
      }

      const rawScore = (earned / possible) * 100 - penalty;
      const cappedRaw = Math.max(20, Math.min(maxCap, rawScore));
      const matchPercent = Math.round(cappedRaw);
      const benchGrade = getBenchmarkGrade(d);

      return {
        ...d,
        matchPercent,
        _cappedRaw: cappedRaw,
        _rawScore: rawScore,
        gpuScore,
        isFold,
        teleScore,
        gbSingle,
        gbMulti,
        wle,
        sustainedWLE,
        benchGrade,
        carrierStatus,
        reasons: reasons.slice(0, 3),
        warnings
      };
    });

  return list.sort(
    (a, b) =>
      b._cappedRaw - a._cappedRaw ||
      b._rawScore - a._rawScore ||
      a.price - b.price
  );
}

/**
 * 通信プラン＋機種レンジ ご提案サマリーを算出
 * （キャリアごとに端末売価・返却施策が異なるため、端末価格は機種レンジの目安として案内）
 */
export function buildCombinedProposal({ plan, device, includeLimitedDiscount = true }) {
  if (!plan || !device) return null;

  const planMonth1to7 = includeLimitedDiscount ? plan.firstYearPayment : plan.monthlyPayment;
  const planMonth8to12 = includeLimitedDiscount ? plan.months8To12Payment : plan.monthlyPayment;
  const planYear2Normal = plan.monthlyPayment;

  const planMonth1to7Effective = includeLimitedDiscount
    ? plan.firstYearEffectivePrice
    : plan.effectivePrice;
  const planYear2Effective = plan.effectivePrice;

  const tierMeta = TIER_INFO[device.tier] || TIER_INFO.Middle;
  const compatibility = evaluateCarrierHandling(device, [plan.carrierKey]);

  return {
    planMonth1to7,
    planMonth8to12,
    planYear2Normal,
    planMonth1to7Effective,
    planYear2Effective,
    tierMeta,
    compatibility,
    carrierLabel: CARRIER_INFO[plan.carrierKey]?.label || plan.carrierStyle?.name || plan.carrierKey
  };
}

/**
 * お客様提示用の整理された見積メモを生成（通信料目安＋端末クラス/OS横断性能）
 */
export function buildCustomerMemoText({
  plan,
  device,
  proposalSummary,
  currentBill,
  includeLimitedDiscount
}) {
  if (!plan || !device || !proposalSummary) return '';
  const diffFromCurrent = (currentBill || 0) - proposalSummary.planMonth1to7;
  const firstPeriodLabel = includeLimitedDiscount && plan.is3MonthLimited ? '1〜3カ月目' : '1〜7カ月目';
  const secondPeriodLabel = includeLimitedDiscount && plan.is3MonthLimited ? '4〜12カ月目' : '8〜12カ月目';
  const lines = [
    '【通信プラン・おすすめ機種 ご提案メモ】',
    '',
    `■ おすすめ通信プラン：${plan.name}（${plan.carrierStyle?.name || plan.carrierKey}）`,
    `・データ容量：${plan.dataLabel}`,
    `・通話：${plan.callNote}`,
    `・通信料 ${firstPeriodLabel}：${proposalSummary.planMonth1to7.toLocaleString()}円/月${plan.perkValue > 0 ? `（ポイント等考慮実質 ${proposalSummary.planMonth1to7Effective.toLocaleString()}円）` : ''}`,
    `・通信料 ${secondPeriodLabel}：${proposalSummary.planMonth8to12.toLocaleString()}円/月 / 2年目以降：${proposalSummary.planYear2Normal.toLocaleString()}円/月`,
    currentBill > 0
      ? diffFromCurrent >= 0
        ? `▶ 現在の通信料金（約${currentBill.toLocaleString()}円/月）より初月 月額 約${diffFromCurrent.toLocaleString()}円（年間 約${(diffFromCurrent * 12).toLocaleString()}円相当）おトク！`
        : `▶ 現在の通信料金（約${currentBill.toLocaleString()}円/月）との差額 +${Math.abs(diffFromCurrent).toLocaleString()}円/月`
      : '',
    includeLimitedDiscount ? '※期間限定割引・増量オプション無料期間を含めた試算です' : '※通常料金ベースの試算です',
    '',
    `■ おすすめ機種：${device.name}（${device.maker} / ${device.os}）`,
    `・価格帯目安：${proposalSummary.tierMeta.label}クラス（SIMフリー参考 ${device.price.toLocaleString()}円〜）`,
    `  ※キャリア・購入形態・キャンペーンにより実売価格は異なります`,
    `・電池持ち：★${device.scores.battery.toFixed(1)}（${device.batteryText}）`,
    `・OSサポート目安：${device.osSupportEnd}（${device.osSupportDetail}）`,
    `・性能目安：Geekbench 6 単体 ${device.geekbenchSingle.toLocaleString()} / 3DMark WLE ${device.threeDMarkWLE.toLocaleString()}（安定${device.threeDMarkStability}%） / AnTuTu約${Math.round(device.antutuScore / 10000)}万点`,
    `・対応補足：${proposalSummary.compatibility.label}`
  ];
  return lines.filter((l) => l !== undefined && l !== null && l !== '').join('\n').trim();
}
