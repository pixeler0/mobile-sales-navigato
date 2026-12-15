import { CARRIER_STYLES } from '../data/carriers.js';
import { INITIAL_SPREADSHEET_ROWS, SPREADSHEET_COLUMNS, checkIsSingleFriendly } from '../data/plans.js';

export { checkIsSingleFriendly };

export function checkAgeCondition(cond, ageGroup) {
  if (!cond || cond === 'all') return true;
  const isU12 = ageGroup === 'u12';
  const isU15 = isU12 || ageGroup === 'u15';
  const isU18 = isU15 || ageGroup === 'u18';
  const isU22 = isU18 || ageGroup === 'u22';
  const isSenior60 = ageGroup === 'senior60' || ageGroup === 'senior65';
  const isSenior65 = ageGroup === 'senior65';

  if (cond === 'u12') return isU12;
  if (cond === 'u15') return isU15;
  if (cond === 'u18') return isU18;
  if (cond === 'u22') return isU22;
  if (cond === 'senior60') return isSenior60;
  if (cond === 'senior65') return isSenior65;
  if (cond === 'u18_senior60') return isU18 || isSenior60;
  return true;
}

export function createPlanEntry({
  id,
  carrierKey,
  category,
  name,
  dataLabel,
  maxData,
  basePrice,
  afterBonusBasePrice,
  u22ExcludedDiscount = 0,
  discounts,
  limitedDiscounts = [],
  callFee,
  callNote,
  zouryoApplied = false,
  zouryoAddGB = 0,
  zouryoFee = 0,
  zouryoFreeMonths = 0,
  perkValue,
  perkNote,
  hasStoreSupport,
  hasOverseasFree,
  hasLineFree,
  isSingleFriendly = false,
  reasons,
  warnings
}) {
  const totalDiscount = discounts.reduce((acc, d) => acc + d.amount, 0);
  const totalLimitedDiscount = limitedDiscounts.reduce((acc, d) => acc + d.amount, 0);
  const is3MonthLimited = limitedDiscounts.some(
    (ld) => ld.period && ld.period.includes('3カ月')
  );
  const is7MonthLimited = limitedDiscounts.some(
    (ld) => ld.period && ld.period.includes('7カ月')
  );
  const isShortTermLimited = is3MonthLimited || is7MonthLimited;

  // 通常時（2年目以降・すべての期間限定割＆増量無料期間・ボーナスパケット終了後）
  const normalBase = afterBonusBasePrice ?? basePrice;
  const planAfterDiscount = Math.max(0, normalBase - totalDiscount);
  const monthlyPayment = planAfterDiscount + callFee + (zouryoApplied ? zouryoFee : 0);
  const effectivePrice = Math.max(0, monthlyPayment - perkValue);

  // ① 初回割引期間（1〜3カ月目 または 1〜7カ月目）
  const activeFirst7Discounts = Math.max(0, totalDiscount - u22ExcludedDiscount);
  const firstYearTotalCost = Math.max(
    0,
    basePrice + callFee - activeFirst7Discounts - totalLimitedDiscount
  );
  const first7MonthsPayment = firstYearTotalCost;
  const first7MonthsEffective = Math.max(0, first7MonthsPayment - perkValue);

  // ② 期間割終了後または8〜12カ月目
  const months8To12BaseAndCall = isShortTermLimited
    ? planAfterDiscount + callFee
    : firstYearTotalCost;
  const months8To12Payment =
    months8To12BaseAndCall + (zouryoApplied ? zouryoFee : 0);
  const months8To12Effective = Math.max(0, months8To12Payment - perkValue);

  return {
    id,
    carrierKey,
    carrierStyle: CARRIER_STYLES[carrierKey] || CARRIER_STYLES.docomo,
    category,
    name,
    dataLabel,
    maxData,
    basePrice,
    discounts,
    limitedDiscounts,
    totalDiscount,
    totalLimitedDiscount,
    is3MonthLimited,
    is7MonthLimited,
    planAfterDiscount,
    callFee,
    callNote,
    zouryoApplied,
    zouryoAddGB,
    zouryoFee,
    zouryoFreeMonths,
    monthlyPayment,
    firstYearPayment: first7MonthsPayment,
    months8To12Payment,
    perkValue,
    perkNote,
    effectivePrice,
    firstYearEffectivePrice: first7MonthsEffective,
    months8To12Effective,
    hasStoreSupport,
    hasOverseasFree,
    hasLineFree,
    isSingleFriendly,
    reasons,
    warnings
  };
}

export function calculatePlanMatch({
  row,
  entry,
  inputs,
  isSingleFriendly,
  hasAnySetDiscount,
  targetEffectivePrice
}) {
  const { dataGB, callType, allowAppCall, needs = {} } = inputs;
  const currentBill = Number(inputs.currentBill) || 0;
  const unmetNeeds = [];
  const matchHighlights = [];

  // 1. データ容量マッチ度 (最大 35点)
  let dataFitScore = 35;
  const rawMaxD = Number(row.maxData) || 0;
  const effectiveMaxD = entry.maxData;

  if (dataGB > 50) {
    if (rawMaxD >= 999 || effectiveMaxD >= 100) {
      dataFitScore = 35;
      matchHighlights.push('大容量・無制限ニーズに合致');
    } else {
      dataFitScore = 25;
    }
  } else {
    if (rawMaxD >= 999) {
      if (row.carrierKey === 'rakuten' && dataGB >= 21) {
        dataFitScore = 34;
        matchHighlights.push('20GB超〜無制限まで定額カバー');
      } else if (dataGB >= 35) {
        dataFitScore = 34;
        matchHighlights.push('大容量でも速度制限なしで安心');
      } else if (dataGB >= 20) {
        dataFitScore = 24;
      } else if (dataGB >= 10) {
        dataFitScore = 16;
      } else {
        dataFitScore = 10;
      }
      if (
        (needs.dazn && row.includesDazn) ||
        (needs.unext && row.includesUnext) ||
        entry.totalLimitedDiscount >= 2000
      ) {
        dataFitScore = Math.min(35, dataFitScore + 9);
      }
    } else {
      const excessGB = effectiveMaxD - dataGB;
      if (entry.zouryoApplied && dataGB > rawMaxD) {
        dataFitScore = 28;
      } else if (excessGB <= 5) {
        dataFitScore = 35;
        matchHighlights.push(`月${dataGB}GBに対して無駄のないデータ容量`);
      } else if (excessGB <= 15) {
        dataFitScore = 33;
        matchHighlights.push(`月${dataGB}GBを余裕をもってカバー`);
      } else if (excessGB <= 25) {
        dataFitScore = 26;
      } else {
        dataFitScore = 18;
      }
    }
  }

  // 2. 通話スタイルマッチ度 (最大 20点)
  let callFitScore = 20;
  if (callType === 'none') {
    if (entry.callFee === 0) {
      callFitScore = 20;
      if (Number(row.callShortFee) === 0 && entry.basePrice >= 4500) {
        callFitScore = 17;
      }
    } else {
      callFitScore = 15;
    }
  } else if (callType === 'short') {
    if (Number(row.callShortFee) === 0) {
      callFitScore = 20;
      matchHighlights.push('短時間かけ放題が追加料金0円で標準付帯');
    } else if (row.useRakutenLink && allowAppCall) {
      callFitScore = 19;
      matchHighlights.push('Rakuten Linkアプリで国内通話無料');
    } else if (entry.callFee <= 550) {
      callFitScore = 18;
      matchHighlights.push('短時間かけ放題オプションが割安');
    } else if (entry.callFee <= 880) {
      callFitScore = 15;
    } else {
      callFitScore = 12;
    }
  } else if (callType === 'unlimited') {
    if (entry.callFee === 0) {
      callFitScore = 20;
      matchHighlights.push('24時間国内通話が追加料金0円');
    } else if (entry.callFee <= 1100) {
      callFitScore = 19;
      matchHighlights.push('24時間かけ放題が割安（+1,100円以下）');
    } else if (entry.callFee <= 1650) {
      callFitScore = 16;
    } else {
      callFitScore = 14;
    }
  }

  // 3. 希望条件・割引環境マッチ度 (最大 30点)
  let conditionFitScore = 30;
  if (needs.singleFriendly) {
    if (isSingleFriendly) {
      matchHighlights.push('固定回線・家族割不要の単身向けプラン');
    } else {
      conditionFitScore -= 22;
      unmetNeeds.push('固定回線や家族割のセット割が前提の料金体系（単身向け対象外）');
    }
  }
  if (needs.storeSupport) {
    if (entry.hasStoreSupport) {
      matchHighlights.push('全国のキャリアショップで対面サポート対応');
    } else {
      conditionFitScore -= 24;
      unmetNeeds.push('対面ショップサポート非対応（オンライン専用）');
    }
  }
  if (needs.lineFree) {
    if (entry.hasLineFree) {
      matchHighlights.push('LINEギガフリーでトーク・通話のギガ消費ゼロ');
    } else {
      conditionFitScore -= 14;
      unmetNeeds.push('LINEギガフリー（ギガ消費ゼロ）非対応');
    }
  }
  if (needs.overseas) {
    if (entry.hasOverseasFree) {
      matchHighlights.push('追加料金なしで海外データローミング対応');
    } else {
      conditionFitScore -= 18;
      unmetNeeds.push('海外ローミング無料特典なし（別料金）');
    }
  }
  if (needs.dazn) {
    if (row.includesDazn) {
      matchHighlights.push('DAZN見放題がプランに標準付帯');
    } else {
      conditionFitScore -= 18;
      unmetNeeds.push('DAZN見放題がセットに含まれない');
    }
  }
  if (needs.unext) {
    if (row.includesUnext) {
      matchHighlights.push('U-NEXT見放題がプランに標準付帯');
    } else {
      conditionFitScore -= 18;
      unmetNeeds.push('U-NEXT見放題がセットに含まれない');
    }
  } else if (row.includesUnext) {
    conditionFitScore -= 8;
  }

  if (!isSingleFriendly && !hasAnySetDiscount) {
    conditionFitScore -= 15;
    if (!needs.singleFriendly) {
      unmetNeeds.push('対象の固定回線・でんき・家族割が未適用のため割高');
    }
  } else if (!isSingleFriendly && hasAnySetDiscount) {
    matchHighlights.push('選択中の自宅ネット/家族/でんきセット割をフル活用');
  }
  conditionFitScore = Math.max(0, Math.min(30, conditionFitScore));

  // 4. 料金・コスパ適合度 (最大 15点)
  let expectedBenchmark = 3200;
  if (dataGB <= 3) expectedBenchmark = 1300;
  else if (dataGB <= 5) expectedBenchmark = 1800;
  else if (dataGB <= 10) expectedBenchmark = 2300;
  else if (dataGB <= 20) expectedBenchmark = 2700;
  else if (dataGB <= 35) expectedBenchmark = 3300;
  else expectedBenchmark = 5000;

  if (callType === 'short') expectedBenchmark += 550;
  if (callType === 'unlimited') expectedBenchmark += 1200;
  if (needs.storeSupport) expectedBenchmark += 600;

  let priceFitScore = 15;
  if (targetEffectivePrice > expectedBenchmark) {
    const overAmount = targetEffectivePrice - expectedBenchmark;
    priceFitScore -= Math.min(12, Math.round(overAmount / 350));
  }
  if (currentBill > 0 && targetEffectivePrice > currentBill) {
    priceFitScore -= 3;
  }
  priceFitScore = Math.max(0, Math.min(15, priceFitScore));

  const totalScore = Math.max(
    35,
    Math.min(99, Math.round(dataFitScore + callFitScore + conditionFitScore + priceFitScore))
  );

  return {
    matchScore: totalScore,
    matchBreakdown: {
      dataFitScore,
      callFitScore,
      conditionFitScore,
      priceFitScore
    },
    unmetNeeds,
    matchHighlights
  };
}

export function normalizeBroadbandTarget(broadband) {
  if (
    broadband === 'au_nifty' ||
    broadband === 'au_catv' ||
    broadband === 'au_power'
  ) {
    return 'au';
  }
  return broadband || 'none';
}

function getBroadbandDiscountLabel(row, broadband) {
  if (row.carrierKey === 'au') {
    if (broadband === 'au_nifty') return 'auスマートバリュー(@nifty光等)';
    if (broadband === 'au_catv') return 'auスマートバリュー(CATV)';
    if (broadband === 'au_power') return 'auスマートバリュー(電力系光)';
    return 'auスマートバリュー';
  }
  if (row.carrierKey === 'uq') {
    if (broadband === 'au_nifty') return '自宅セット割(@nifty光等)';
    if (broadband === 'au_catv') return '自宅セット割(CATV)';
    if (broadband === 'au_power') return '自宅セット割(電力系光)';
    return '自宅セット割(ネット)';
  }
  return row.bbFamExclusive ? '自宅・光セット割' : '光回線セット割';
}

export function evaluatePlansFromSpreadsheet(rows, inputs) {
  const {
    dataGB,
    ageGroup,
    broadband,
    denki,
    docomoYears,
    familyCarrier,
    familyCount,
    card,
    callType,
    allowAppCall,
    monthlySpend,
    needs = {},
    zouryoMode = 'auto',
    upgradeFrom = 'none',
    sbOuchiSumahoWari = false
  } = inputs;

  if (dataGB === null || dataGB === undefined || dataGB === '') {
    return [];
  }

  const numericDataGB = Number(dataGB);
  if (!Number.isFinite(numericDataGB) || numericDataGB <= 0) {
    return [];
  }

  const isU12 = ageGroup === 'u12';
  const isU18 = isU12 || ageGroup === 'u15' || ageGroup === 'u18';
  const isU22 = isU18 || ageGroup === 'u22';
  const isSenior60 = ageGroup === 'senior60' || ageGroup === 'senior65';
  const isSenior65 = ageGroup === 'senior65';
  const normalizedBroadband = normalizeBroadbandTarget(broadband);

  const activeRows = rows.filter((r) => {
    if (!r.enabled) return false;
    if (!checkAgeCondition(r.ageCondition, ageGroup)) return false;
    if (r.id === 'rakuten_unext' && !needs.unext && dataGB <= 20) return false;

    const minD =
      isU18 && r.id === 'ymobile_simple3_m' ? 0 : Number(r.minData) || 0;
    const maxD = Number(r.maxData) || 0;
    const addGB = Number(r.zouryoAddGB) || 0;
    const effectiveMaxD = zouryoMode !== 'off' ? maxD + addGB : maxD;

    return dataGB >= minD && dataGB <= effectiveMaxD;
  });

  const evaluated = activeRows.map((row) => {
    const basePrice = Number(row.basePrice) || 0;
    const discounts = [];
    const limitedDiscounts = [];

    const maxD = Number(row.maxData) || 0;
    const addGB = Number(row.zouryoAddGB) || 0;
    const zouryoFeeVal = Number(row.zouryoFee) || 0;
    const zouryoFreeMonthsVal = Number(row.zouryoFreeMonths) || 0;
    const needsZouryoForCapacity = dataGB > maxD && dataGB <= maxD + addGB;
    const isZouryoApplied =
      addGB > 0 &&
      (needsZouryoForCapacity || (zouryoMode === 'always' && zouryoFeeVal > 0));

    const hasBBMatch =
      row.bbTarget && row.bbTarget !== 'none' && normalizedBroadband === row.bbTarget;
    const bbDiscAmount = hasBBMatch ? Number(row.bbDiscount) || 0 : 0;

    const hasFamMatch =
      row.famTarget && row.famTarget !== 'none' && familyCarrier === row.famTarget;
    let famDiscAmount = 0;
    if (hasFamMatch) {
      if (familyCount >= 3) famDiscAmount = Number(row.famDiscount3) || 0;
      else if (familyCount === 2) famDiscAmount = Number(row.famDiscount2) || 0;
    }

    const hasDenkiMatch =
      row.denkiTarget && row.denkiTarget !== 'none' && denki === row.denkiTarget;
    const denkiDiscAmount = hasDenkiMatch ? Number(row.denkiDiscount) || 0 : 0;

    const ouchi1stVal = Number(row.ouchiSumaho1stYear) || 0;
    const ouchi2ndGoldVal = Number(row.ouchiSumaho2ndYearGold) || 0;
    const canApplyOuchiSumaho =
      sbOuchiSumahoWari &&
      row.carrierKey === 'softbank' &&
      hasBBMatch &&
      ouchi1stVal > 0;

    let candidateUpgradeLimited = 0;
    let candidateUpgradeName = '';
    if (
      upgradeFrom === 'uq_to_au' &&
      row.upgradeTarget === 'uq_to_au' &&
      Number(row.upgradeDiscount) > 0
    ) {
      candidateUpgradeLimited = Number(row.upgradeDiscount);
      candidateUpgradeName = 'UQ mobile→au移行プログラム';
    } else if (
      upgradeFrom === 'ym_to_sb' &&
      row.upgradeTarget === 'ym_to_sb' &&
      Number(row.upgradeDiscount) > 0
    ) {
      candidateUpgradeLimited = Number(row.upgradeDiscount);
      candidateUpgradeName = 'ワイモバイル→ソフトバンクのりかえ特典＋';
    } else if (
      upgradeFrom === 'linemo_to_sb' &&
      row.upgradeTarget === 'ym_to_sb' &&
      Number(row.linemoUpgradeDiscount) > 0
    ) {
      candidateUpgradeLimited = Number(row.linemoUpgradeDiscount);
      candidateUpgradeName = 'LINEMO→ソフトバンクのりかえ特典';
    }

    const ouchiTotal1stYearBenefit = ouchi1stVal;
    const famPlusUpgradeBenefit = famDiscAmount + candidateUpgradeLimited;
    const isOuchiSumahoActive =
      canApplyOuchiSumaho && ouchiTotal1stYearBenefit >= famPlusUpgradeBenefit;

    if (isOuchiSumahoActive) {
      famDiscAmount = 0;
      candidateUpgradeLimited = 0;
    }

    const bbDiscountLabel = getBroadbandDiscountLabel(row, broadband);

    if (row.bbFamExclusive) {
      if (row.denkiExclusive) {
        if (bbDiscAmount >= denkiDiscAmount && bbDiscAmount >= famDiscAmount && bbDiscAmount > 0) {
          discounts.push({ name: bbDiscountLabel, amount: bbDiscAmount });
        } else if (denkiDiscAmount >= famDiscAmount && denkiDiscAmount > 0) {
          discounts.push({
            name:
              row.carrierKey === 'uq'
                ? '自宅セット割(でんきコース)'
                : 'おうち割 でんきセット(E)',
            amount: denkiDiscAmount
          });
        } else if (famDiscAmount > 0) {
          discounts.push({ name: '家族セット割', amount: famDiscAmount });
        }
      } else {
        if (bbDiscAmount >= famDiscAmount && bbDiscAmount > 0) {
          discounts.push({ name: bbDiscountLabel, amount: bbDiscAmount });
        } else if (famDiscAmount > 0) {
          discounts.push({ name: '家族セット割', amount: famDiscAmount });
        }
        if (denkiDiscAmount > 0) {
          discounts.push({ name: 'でんきセット割', amount: denkiDiscAmount });
        }
      }
    } else {
      if (bbDiscAmount > 0) {
        discounts.push({ name: bbDiscountLabel, amount: bbDiscAmount });
      }
      if (famDiscAmount > 0) {
        discounts.push({
          name: `家族割(${familyCount >= 3 ? '3回線+' : '2回線'})`,
          amount: famDiscAmount
        });
      }
      if (denkiDiscAmount > 0) {
        discounts.push({
          name:
            row.denkiTarget === 'docomo'
              ? 'ドコモでんきセット割'
              : row.denkiTarget === 'softbank'
              ? 'おうち割 でんきセット'
              : 'でんきセット割',
          amount: denkiDiscAmount
        });
      }
    }

    const isPayPayGold = card === 'paypay_gold';
    if (row.cardTarget && row.cardTarget !== 'none') {
      const isGold =
        card === `${row.cardTarget}_gold` ||
        (row.cardTarget === 'aupay' && card === 'aupay_gold');
      const isNormal = card === row.cardTarget || isGold;
      if (isGold && Number(row.cardDiscountGold) > 0) {
        discounts.push({
          name: 'カード割(ゴールド)',
          amount: Number(row.cardDiscountGold)
        });
      } else if (isNormal && Number(row.cardDiscountNormal) > 0) {
        discounts.push({
          name: 'カードお支払割',
          amount: Number(row.cardDiscountNormal)
        });
      }
    }

    if (isOuchiSumahoActive) {
      if (isPayPayGold && ouchi2ndGoldVal > 0) {
        discounts.push({
          name: 'おうちスマホ割(2年目以降も継続・Gold特典)',
          amount: ouchi2ndGoldVal
        });
        const firstYearExtra = Math.max(0, ouchi1stVal - ouchi2ndGoldVal);
        if (firstYearExtra > 0) {
          limitedDiscounts.push({
            name: 'おうちスマホ割(1年目増額分・計-2,860円)',
            amount: firstYearExtra,
            period: '1年間（翌月〜13カ月目）',
            condition: 'SoftBank光/Air新規加入（家族割・のりかえ特典と排他）'
          });
        }
      } else {
        limitedDiscounts.push({
          name: 'おうちスマホ割',
          amount: ouchi1stVal,
          period: '1年間（翌月〜13カ月目）',
          condition: 'SoftBank光/Air新規加入（PayPayカードゴールドなら2年目以降も-1,210円継続）'
        });
      }
    }

    if (candidateUpgradeLimited > 0) {
      limitedDiscounts.push({
        name: candidateUpgradeName,
        amount: candidateUpgradeLimited,
        period: '1年間（12カ月間）',
        condition: 'サブブランドからの番号移行（アップグレード）特典'
      });
    }

    if (row.carrierKey === 'docomo') {
      if (docomoYears === '20plus' && Number(row.longTerm20Discount) > 0) {
        discounts.push({
          name: '長期利用割(20年以上)',
          amount: Number(row.longTerm20Discount)
        });
      } else if (docomoYears === '10plus' && Number(row.longTerm10Discount) > 0) {
        discounts.push({
          name: '長期利用割(10年以上)',
          amount: Number(row.longTerm10Discount)
        });
      }
    }

    if (isU12 && Number(row.youthDiscountU12) > 0) {
      discounts.push({
        name: 'こども割(12歳以下)',
        amount: Number(row.youthDiscountU12)
      });
    } else if (isU22 && Number(row.youthDiscountU22) > 0) {
      discounts.push({
        name: '青春・学割(22歳以下)',
        amount: Number(row.youthDiscountU22)
      });
    }

    const isUqKomikomiGold = row.id === 'uq_komikomi_value' && card === 'aupay_gold';
    const isUqKomikomiOyako = row.id === 'uq_komikomi_value' && isU18;
    const isYmobileOyakoTarget =
      isU18 && (row.id === 'ymobile_simple3_m' || row.id === 'ymobile_simple3_l');
    const isYmobilePayPayBonus =
      isU18 &&
      card === 'paypay' &&
      (row.id === 'ymobile_simple3_s' ||
        row.id === 'ymobile_simple3_m' ||
        row.id === 'ymobile_simple3_l');

    if (isUqKomikomiGold) {
      discounts.push({
        name: 'UQコミコミおトク割(au PAYゴールド継続)',
        amount: 660
      });
    }

    const isSbDebut2 = row.id === 'sb_debut2_3gb' || row.id === 'sb_debut2_30gb';
    const isSbDebutSetEligible =
      isSbDebut2 && isU18 && familyCarrier === 'softbank' && familyCount >= 2;
    const requiresSbFamilyForDebutSet = isSbDebut2 && !isSbDebutSetEligible;

    const hasYmobileExclusiveBaseDisc =
      row.carrierKey === 'ymobile' &&
      (bbDiscAmount > 0 || famDiscAmount > 0 || (row.denkiExclusive && denkiDiscAmount > 0));

    if (
      row.limitedName &&
      Number(row.limitedAmount) > 0 &&
      checkAgeCondition(row.limitedAgeCondition, ageGroup) &&
      !hasYmobileExclusiveBaseDisc &&
      !isYmobileOyakoTarget &&
      !isUqKomikomiGold &&
      !requiresSbFamilyForDebutSet
    ) {
      limitedDiscounts.push({
        name: row.limitedName,
        amount: Number(row.limitedAmount),
        period: row.limitedPeriod || '期間限定',
        condition: row.limitedNote || '条件適用時'
      });
    }

    if (isUqKomikomiOyako) {
      limitedDiscounts.push({
        name: 'UQ親子応援割（コミコミ・+300GB特典付）',
        amount: 1100,
        period: '翌月から1年間（12カ月）',
        condition: '5〜18歳および同一家族セット割グループの家族対象（3年間使える300GBデータボーナス進呈）'
      });
    }

    if (isYmobileOyakoTarget) {
      limitedDiscounts.push({
        name: 'ワイモバ親子割（2026-2027）',
        amount: 1100,
        period: '翌月から1年間（12カ月）',
        condition: '5〜18歳および同一家族割引グループの家族対象（おうち割光セット・家族割・でんき割と併用可）'
      });
    }

    if (isYmobilePayPayBonus) {
      limitedDiscounts.push({
        name: 'PayPayカード割増額特典（親子割）',
        amount: 220,
        period: '翌月から1年間（12カ月）',
        condition: '5〜18歳および家族が通常PayPayカード払いで1年間-220円増額（計-550円）'
      });
    }

    if (row.id === 'docomo_max_unlim' && isSenior60) {
      limitedDiscounts.push({
        name: 'ドコモ MAX 60歳以上割（無制限段階）',
        amount: 550,
        period: '最大3カ月間',
        condition: '60歳以上は30GB超（無制限）利用時も最大3カ月間-550円割引（光・家族3人・dカードGOLD併用で4,928円）'
      });
    }

    let callFee = 0;
    let callNote = row.callDefaultNote || '従量制 (22円/30秒)';
    if (row.useRakutenLink && allowAppCall) {
      callFee = 0;
      callNote = 'Rakuten Linkアプリ利用で国内通話24時間無料';
    } else if (callType === 'short') {
      callFee = Number(row.callShortFee) || 0;
      callNote =
        callFee === 0
          ? row.callDefaultNote || '短時間通話無料が標準付帯'
          : `準定額・短時間かけ放題 (+${callFee.toLocaleString()}円)`;
    } else if (callType === 'unlimited') {
      callFee = isSenior60
        ? Number(row.callSeniorUnlimitedFee ?? row.callUnlimitedFee) || 0
        : Number(row.callUnlimitedFee) || 0;
      callNote =
        isSenior60 && callFee < Number(row.callUnlimitedFee)
          ? `60歳以上通話割で24時間かけ放題 (+${callFee.toLocaleString()}円)`
          : `24時間かけ放題OP (+${callFee.toLocaleString()}円)`;
    }

    if (
      upgradeFrom === 'linemo_to_sb' &&
      row.upgradeTarget === 'ym_to_sb' &&
      !isOuchiSumahoActive &&
      callFee >= 880
    ) {
      limitedDiscounts.push({
        name: 'LINEMOのりかえ通話OP割引',
        amount: 880,
        period: '1年間（12カ月間）',
        condition: 'LINEMO→SBのりかえ特典（通話オプション割引）'
      });
    }

    let perkValue = Number(row.fixedBonusPoint) || 0;
    const perkNotes = [];
    if (perkValue > 0) {
      perkNotes.push(`毎月${perkValue}pt付与`);
    }

    if (Number(row.poikatsuCap) > 0) {
      const isGoldCard =
        Boolean(row.cardTarget && row.cardTarget !== 'none') &&
        card === `${row.cardTarget}_gold`;
      const hasTargetCard =
        card === row.cardTarget || isGoldCard;
      const ratePct = isGoldCard
        ? Number(row.poikatsuRateGold)
        : hasTargetCard
        ? Number(row.poikatsuRateNormal)
        : Math.max(1, Math.floor(Number(row.poikatsuRateNormal) / 2));
      const earned = Math.min(
        Number(row.poikatsuCap),
        Math.floor((monthlySpend * ratePct) / 100)
      );
      if (earned > 0) {
        perkValue += earned;
        perkNotes.push(`ポイ活還元(約${earned.toLocaleString()}pt/月)`);
      }
    }

    if (needs.dazn && row.includesDazn) {
      perkValue += 4200;
      perkNotes.push('DAZN見放題(4,200円相当)');
    }
    if (needs.unext && row.includesUnext) {
      perkValue += 2189;
      perkNotes.push('U-NEXT見放題(2,189円相当)');
    } else if (row.includesUnext) {
      perkValue += 500;
      perkNotes.push('U-NEXT見放題付帯');
    }
    if (needs.overseas && row.hasOverseasFree) {
      perkValue += row.carrierKey === 'rakuten' ? 500 : 980;
      perkNotes.push('海外ローミング無料特典');
    }
    if (needs.lineFree && row.hasLineFree) {
      perkValue += 300;
      perkNotes.push('LINEギガフリー節約効果');
    }
    if (row.carrierKey === 'rakuten' && isSenior65) {
      perkValue += 110;
      perkNotes.push('最強シニアプログラム110pt還元');
    }
    if (row.carrierKey === 'rakuten' && card === 'rakuten') {
      perkValue += 100;
      perkNotes.push('楽天市場SPU優遇');
    }

    const reasons = row.reasonsText
      ? String(row.reasonsText).split('|').map((s) => s.trim()).filter(Boolean)
      : [];
    const warnings = row.warningText
      ? String(row.warningText).split('|').map((s) => s.trim()).filter(Boolean)
      : [];

    if (needs.storeSupport && !row.hasStoreSupport) {
      warnings.push('オンライン専用プランのため店舗での対面サポートは非対応（または有償）です');
    }

    const isSingleFriendly = checkIsSingleFriendly(row);
    const hasAnySetDiscount =
      bbDiscAmount > 0 ||
      famDiscAmount > 0 ||
      denkiDiscAmount > 0 ||
      isOuchiSumahoActive ||
      candidateUpgradeLimited > 0 ||
      limitedDiscounts.length > 0;

    if (needs.singleFriendly && !isSingleFriendly) {
      warnings.push('光回線や家族割などのセット割を前提とした料金プランです（単身・セット割なしでは割高になります）');
    }

    if (isZouryoApplied) {
      reasons.unshift(
        `増量オプション（+${addGB}GB・月額${zouryoFeeVal}円）適用で最大${maxD + addGB}GBまで対応（初月〜${zouryoFreeMonthsVal}カ月間は無料！）`
      );
    }

    if (isUqKomikomiOyako) {
      reasons.unshift(
        `UQ親子応援割適用！1年間さらに-1,100円（月額2,068円）＋3年間使える300GBデータボーナス進呈${
          isUqKomikomiGold ? '（au PAYゴールド特典で2年目以降も-660円継続）' : ''
        }！`
      );
    }

    if (isYmobileOyakoTarget) {
      reasons.unshift(
        `ワイモバ親子割（2026-2027）適用！翌月から1年間毎月-1,100円割引${
          isYmobilePayPayBonus ? '＋通常PayPayカード増額特典(-220円×1年)' : ''
        }（おうち割光セット・家族割・でんき割と併用可）！`
      );
    } else if (isYmobilePayPayBonus) {
      reasons.unshift(
        'PayPayカード割増額特典（親子割）適用！通常PayPayカード払いで1年間さらに-220円割引（計-550円）！'
      );
    }

    if (isOuchiSumahoActive) {
      reasons.unshift(
        `新設「おうちスマホ割」適用！1年目は毎月-2,860円割引${
          isPayPayGold ? '、2年目以降もPayPayカードゴールド特典で毎月-1,210円割引がずっと継続' : ''
        }！`
      );
    } else if (candidateUpgradeLimited > 0) {
      reasons.unshift(
        `${candidateUpgradeName}適用！移行翌月から1年間（12カ月間）毎月-${candidateUpgradeLimited.toLocaleString()}円割引！`
      );
    }

    const isDocomoPromoExcluded = limitedDiscounts.some(
      (ld) => ld.name.includes('ドコモU22割') || ld.name.includes('ドコモ MAX 60歳以上割')
    );
    const u22ExcludedDiscount = isDocomoPromoExcluded
      ? discounts
          .filter((d) => d.name.includes('でんき') || d.name.includes('長期利用割'))
          .reduce((acc, d) => acc + d.amount, 0)
      : 0;
    const isDocomoBonusRow =
      row.id === 'docomo_max_u22_28gb' ||
      row.id === 'docomo_max_u22_30gb' ||
      row.id === 'docomo_max_o60_28gb' ||
      row.id === 'docomo_max_o60_30gb';
    const afterBonusBasePrice = isDocomoBonusRow
      ? dataGB > 3
        ? 8448
        : dataGB > 1
        ? 6798
        : basePrice
      : basePrice;

    const entry = createPlanEntry({
      id: row.id,
      carrierKey: row.carrierKey in CARRIER_STYLES ? row.carrierKey : 'docomo',
      category: row.category,
      name: isZouryoApplied ? `${row.name}＋増量OP` : row.name,
      dataLabel: isZouryoApplied
        ? `${row.dataLabel}（増量OPで${maxD + addGB}GB）`
        : row.dataLabel,
      maxData: isZouryoApplied ? maxD + addGB : maxD,
      basePrice,
      afterBonusBasePrice,
      u22ExcludedDiscount,
      discounts,
      limitedDiscounts,
      callFee,
      callNote,
      zouryoApplied: isZouryoApplied,
      zouryoAddGB: isZouryoApplied ? addGB : 0,
      zouryoFee: isZouryoApplied ? zouryoFeeVal : 0,
      zouryoFreeMonths: isZouryoApplied ? zouryoFreeMonthsVal : 0,
      perkValue,
      perkNote: perkNotes.length ? perkNotes.join('＋') : null,
      hasStoreSupport: Boolean(row.hasStoreSupport),
      hasOverseasFree: Boolean(row.hasOverseasFree),
      hasLineFree: Boolean(row.hasLineFree),
      isSingleFriendly,
      reasons,
      warnings
    });

    const normalMatch = calculatePlanMatch({
      row,
      entry,
      inputs,
      isSingleFriendly,
      hasAnySetDiscount,
      targetEffectivePrice: entry.effectivePrice
    });

    const firstYearMatch = calculatePlanMatch({
      row,
      entry,
      inputs,
      isSingleFriendly,
      hasAnySetDiscount,
      targetEffectivePrice: entry.firstYearEffectivePrice
    });

    return {
      ...entry,
      isSingleFriendly,
      unmetNeeds: normalMatch.unmetNeeds,
      matchScore: normalMatch.matchScore,
      matchBreakdown: normalMatch.matchBreakdown,
      matchHighlights: normalMatch.matchHighlights,
      firstYearMatchScore: firstYearMatch.matchScore,
      firstYearMatchBreakdown: firstYearMatch.matchBreakdown
    };
  });

  return evaluated.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return a.effectivePrice - b.effectivePrice;
  });
}

export function rowsToCSV(rows) {
  const headers = SPREADSHEET_COLUMNS.map((c) => c.key);
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(','))
  ];
  return lines.join('\n');
}

export function parseCSVOrTSV(text, fallbackRows = INITIAL_SPREADSHEET_ROWS) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return fallbackRows;
  const delimiter = trimmed.split('\n')[0].includes('\t') ? '\t' : ',';

  const parseLine = (line) => {
    const result = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        result.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    result.push(cur);
    return result;
  };

  const rawLines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (rawLines.length < 2) return fallbackRows;

  const headers = parseLine(rawLines[0]).map((h) => h.trim());
  const colTypeMap = {};
  SPREADSHEET_COLUMNS.forEach((c) => {
    colTypeMap[c.key] = c.type;
  });

  return rawLines.slice(1).map((line, idx) => {
    const vals = parseLine(line);
    const obj = {
      ...INITIAL_SPREADSHEET_ROWS[0],
      id: `custom_row_${Date.now()}_${idx}`,
      limitedNote: '',
      warningText: '',
      youthDiscountU12: 0,
      youthDiscountU22: 0,
      upgradeTarget: 'none',
      upgradeDiscount: 0,
      linemoUpgradeDiscount: 0,
      ouchiSumaho1stYear: 0,
      ouchiSumaho2ndYearGold: 0,
      fixedBonusPoint: 0,
      poikatsuRateNormal: 0,
      poikatsuRateGold: 0,
      poikatsuCap: 0,
      zouryoAddGB: 0,
      zouryoFee: 0,
      zouryoFreeMonths: 0,
      useRakutenLink: false,
      callDefaultNote: '従量制 (22円/30秒)'
    };
    headers.forEach((key, i) => {
      if (vals[i] === undefined) return;
      const rawVal = vals[i].trim();
      const type = colTypeMap[key];
      if (type === 'number') {
        obj[key] = Number(rawVal) || 0;
      } else if (type === 'boolean') {
        obj[key] = rawVal.toLowerCase() === 'true' || rawVal === '1' || rawVal === 'TRUE';
      } else {
        obj[key] = rawVal;
      }
    });
    if (obj.carrierKey === 'rakuten') {
      obj.useRakutenLink = true;
    }
    if (!headers.includes('isSingleFriendly')) {
      delete obj.isSingleFriendly;
      obj.isSingleFriendly = checkIsSingleFriendly(obj);
    }
    return obj;
  });
}

export function normalizeGoogleSheetCsvUrl(inputUrl) {
  const url = String(inputUrl || '').trim();
  if (!url) return '';
  if (url.includes('output=csv') || url.endsWith('.csv')) return url;
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    const gidMatch = url.match(/gid=([0-9]+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
    return `https://docs.google.com/spreadsheets/d/${match[1]}/export?format=csv${gidParam}`;
  }
  return url;
}
