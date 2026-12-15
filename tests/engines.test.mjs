import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { INITIAL_SPREADSHEET_ROWS } from '../src/data/plans.js';
import { INITIAL_DEVICES, enrichDeviceSpecs } from '../src/data/devices.js';
import { OFFICIAL_IMAGE_SOURCES } from '../src/data/officialImageSources.js';
import { MAKERS, SALES_PERSONAS, TIER_INFO } from '../src/data/carriers.js';
import {
  evaluatePlansFromSpreadsheet,
  rowsToCSV,
  parseCSVOrTSV,
  normalizeGoogleSheetCsvUrl
} from '../src/utils/planEngine.js';
import {
  evaluateCarrierHandling,
  getBenchmarkGrade,
  scoreDevices,
  buildCombinedProposal,
  buildCustomerMemoText
} from '../src/utils/deviceEngine.js';
import { decodePngBytes, inflateZlibPure } from '../src/utils/pngCanvasDecoder.js';
import { LAPTOP_CPUS, LAPTOP_MAKERS, LAPTOP_POP_PRESETS } from '../src/data/laptops.js';
import {
  DEFAULT_PC_STATE,
  diagnoseLaptopRecommendation,
  compareLaptopPops,
  buildLaptopProposalMemo
} from '../src/utils/laptopEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PHONES_ASSET_DIR = path.resolve(__dirname, '../src/assets/phones');

test('Official phone assets: all 51 devices have valid bundled PNG assets, official metadata, and Canvas/pure-JS decode', async () => {
  assert.equal(INITIAL_DEVICES.length, 51);
  const sourceKeys = Object.keys(OFFICIAL_IMAGE_SOURCES);
  assert.equal(sourceKeys.length, 51);

  const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  for (const dev of INITIAL_DEVICES) {
    const pngPath = path.join(PHONES_ASSET_DIR, `${dev.id}.png`);
    assert.equal(fs.existsSync(pngPath), true, `${dev.id}.png must exist`);
    const buf = fs.readFileSync(pngPath);
    assert.ok(buf.length > 500, `${dev.id}.png size must be > 500B (got ${buf.length})`);
    assert.equal(buf.subarray(0, 8).equals(pngSig), true, `${dev.id}.png valid PNG signature`);

    const decoded = await decodePngBytes(new Uint8Array(buf));
    assert.ok(decoded.width > 0 && decoded.height > 0, `${dev.id}.png decoded dims`);
    assert.equal(decoded.rgba.length, decoded.width * decoded.height * 4, `${dev.id}.png RGBA length`);
    let hasVisiblePixel = false;
    for (let i = 3; i < decoded.rgba.length; i += 4) {
      if (decoded.rgba[i] > 0) {
        hasVisiblePixel = true;
        break;
      }
    }
    assert.equal(hasVisiblePixel, true, `${dev.id}.png has visible non-transparent pixels`);

    // Verify pure-JS inflate fallback matches DecompressionStream across all 51 assets
    const origDecompress = globalThis.DecompressionStream;
    let decodedPure;
    try {
      globalThis.DecompressionStream = undefined;
      decodedPure = await decodePngBytes(new Uint8Array(buf));
    } finally {
      globalThis.DecompressionStream = origDecompress;
    }
    assert.equal(decodedPure.width, decoded.width, `${dev.id}.png pure width parity`);
    assert.equal(decodedPure.height, decoded.height, `${dev.id}.png pure height parity`);
    assert.deepEqual(decodedPure.rgba, decoded.rgba, `${dev.id}.png pure-JS inflate pixel parity`);

    const meta = OFFICIAL_IMAGE_SOURCES[dev.id];
    assert.ok(meta, `${dev.id} official source metadata exists`);
    assert.ok(meta.sourceLabel.length > 0, `${dev.id} sourceLabel present`);
    assert.ok(meta.pageUrl.startsWith('https://'), `${dev.id} pageUrl is https`);
    assert.ok(meta.imageUrl.startsWith('https://'), `${dev.id} imageUrl is https`);
  }
  assert.equal(typeof inflateZlibPure, 'function');
});

test('Data integrity: 44 plans and 51 devices with fixed OPPO Find X9 maker', () => {
  assert.equal(INITIAL_SPREADSHEET_ROWS.length, 44);
  assert.equal(INITIAL_DEVICES.length, 51);

  const findX9 = INITIAL_DEVICES.find((d) => d.id === 'find_x9');
  assert.ok(findX9, 'find_x9 exists');
  assert.equal(findX9.maker, 'OPPO');
  assert.equal(findX9.brand, 'OPPO');

  const sense11 = INITIAL_DEVICES.find((d) => d.id === 'aquos_sense11');
  assert.ok(sense11, 'aquos_sense11 exists');
  assert.equal(INITIAL_DEVICES.find((d) => d.id === 'aquos_sense10'), undefined, 'aquos_sense10 removed');
  assert.equal(sense11.weight, 157);
  assert.equal(sense11.price, 94600);

  const simple8 = INITIAL_DEVICES.find((d) => d.id === 'simple_sumaho_8');
  assert.ok(simple8, 'simple_sumaho_8 exists');
  assert.equal(INITIAL_DEVICES.find((d) => d.id === 'simple_sumaho_7'), undefined, 'simple_sumaho_7 removed');
  assert.equal(simple8.weight, 183);
  assert.equal(simple8.price, 69840);
  assert.equal(simple8.isSenior, true);

  const motog37 = INITIAL_DEVICES.find((d) => d.id === 'motorola_motog37');
  assert.ok(motog37, 'motorola_motog37 exists');
  assert.equal(motog37.cpu, 'MediaTek Dimensity 6300');
  assert.equal(motog37.price, 38800);
  assert.equal(motog37.ram, 8);
  assert.deepEqual(motog37.carriers, ['docomo', 'softbank']);

  const kantan5 = INITIAL_DEVICES.find((d) => d.id === 'kantan_sumaho_5');
  assert.ok(kantan5, 'kantan_sumaho_5 exists');
  assert.equal(kantan5.maker, 'シニアスマホ');
  assert.equal(kantan5.brand, 'ZTE');
  assert.equal(kantan5.cpu, 'Snapdragon 4 Gen 2');
  assert.equal(kantan5.ram, 6);
  assert.equal(kantan5.price, 46800);
  assert.equal(kantan5.isSenior, true);
  assert.deepEqual(kantan5.carriers, ['ymobile']);

  const nubiaS3 = INITIAL_DEVICES.find((d) => d.id === 'nubia_s3');
  assert.ok(nubiaS3, 'nubia_s3 exists');
  assert.equal(nubiaS3.maker, 'nubia');
  assert.equal(nubiaS3.cpu, 'UNISOC T8300');
  assert.equal(nubiaS3.ram, 4);
  assert.equal(nubiaS3.price, 31680);
  assert.equal(nubiaS3.refreshRate, 120);
  assert.deepEqual(nubiaS3.carriers, ['ymobile']);

  for (const dev of INITIAL_DEVICES) {
    assert.ok(dev.geekbenchSingle > 0, `${dev.id} has geekbenchSingle`);
    assert.ok(dev.geekbenchMulti > 0, `${dev.id} has geekbenchMulti`);
    assert.ok(dev.threeDMarkWLE > 0, `${dev.id} has threeDMarkWLE`);
    assert.ok(dev.threeDMarkStability > 0, `${dev.id} has threeDMarkStability`);
    assert.ok(dev.threeDMarkSustained > 0, `${dev.id} has threeDMarkSustained`);
    assert.ok(dev.os === 'iOS' || dev.os === 'Android', `${dev.id} has OS`);
  }
});

test('Docomo 2026-12 plan revision: mini2, renewed ahamo 3-tier & Poikatsu, MAX 60+ discount, Poikatsu 20', () => {
  const baseDocomoInput = {
    dataGB: 6,
    ageGroup: 'adult',
    broadband: 'docomo',
    denki: 'docomo',
    docomoYears: '20plus',
    familyCarrier: 'docomo',
    familyCount: 3,
    card: 'dcard_gold',
    callType: 'none',
    allowAppCall: false,
    monthlySpend: 50000,
    currentBill: 6000,
    zouryoMode: 'auto',
    upgradeFrom: 'none',
    sbOuchiSumahoWari: false,
    needs: {}
  };

  // 1. ドコモ mini2（〜6GB / 6〜12GB）: フル割引で 858円 / 2,178円、みんなドコモ割は2回線以上一律-550円、dカード通常-220円/GOLD-550円
  const mini2_6 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, baseDocomoInput)
    .find((p) => p.id === 'docomo_mini2_6gb');
  assert.ok(mini2_6, 'docomo_mini2_6gb evaluated at 6GB');
  assert.equal(mini2_6.basePrice, 3278);
  assert.equal(mini2_6.monthlyPayment, 858, 'mini2 ~6GB full discount = 858');

  const mini2_6_normalCard_2fam = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    familyCount: 2,
    card: 'dcard'
  }).find((p) => p.id === 'docomo_mini2_6gb');
  assert.equal(mini2_6_normalCard_2fam.monthlyPayment, 1188, 'mini2 ~6GB normal dcard + 2 lines = 3278 - 1210 - 550 - 220 - 110 = 1188');

  const mini2_12 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    dataGB: 12
  }).find((p) => p.id === 'docomo_mini2_12gb');
  assert.ok(mini2_12, 'docomo_mini2_12gb evaluated at 12GB');
  assert.equal(mini2_12.monthlyPayment, 2178, 'mini2 6-12GB full discount = 2178');

  // ドコモ mini2 60歳以上 かけ放題割（1,980円 -> 990円）
  const mini2_seniorCall = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    ageGroup: 'senior60',
    callType: 'unlimited'
  }).find((p) => p.id === 'docomo_mini2_6gb');
  assert.equal(mini2_seniorCall.callFee, 990, 'mini2 60+ unlimited call option = 990');
  assert.equal(mini2_seniorCall.monthlyPayment, 1848, 'mini2 ~6GB full discount + 60+ unlimited call = 1848');

  // 2. ahamo 3段階制（〜40GB: 3,135円 / 40〜60GB: 4,125円 / 60〜120GB: 5,115円）＆ ahamo ポイ活（7,315円）
  const ahamo40 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    dataGB: 40,
    broadband: 'none',
    denki: 'none',
    familyCarrier: 'none',
    familyCount: 1,
    card: 'none'
  }).find((p) => p.id === 'ahamo_40gb');
  assert.ok(ahamo40, 'ahamo_40gb evaluated at 40GB');
  assert.equal(ahamo40.monthlyPayment, 3135);
  assert.equal(ahamo40.isSingleFriendly, true);

  const ahamo60 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    dataGB: 50,
    broadband: 'none',
    denki: 'none',
    familyCarrier: 'none',
    familyCount: 1,
    card: 'none'
  }).find((p) => p.id === 'ahamo_60gb');
  assert.ok(ahamo60, 'ahamo_60gb evaluated at 50GB');
  assert.equal(ahamo60.monthlyPayment, 4125);

  const ahamo120 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    dataGB: 100,
    broadband: 'none',
    denki: 'none',
    familyCarrier: 'none',
    familyCount: 1,
    card: 'none'
  }).find((p) => p.id === 'ahamo_120gb');
  assert.ok(ahamo120, 'ahamo_120gb evaluated at 100GB');
  assert.equal(ahamo120.monthlyPayment, 5115);

  const ahamoPoikatsu = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    dataGB: 100,
    broadband: 'none',
    denki: 'none',
    familyCarrier: 'none',
    familyCount: 1,
    card: 'dcard_gold',
    monthlySpend: 40000
  }).find((p) => p.id === 'ahamo_poikatsu');
  assert.ok(ahamoPoikatsu, 'ahamo_poikatsu evaluated at 100GB');
  assert.equal(ahamoPoikatsu.monthlyPayment, 7315);
  assert.equal(ahamoPoikatsu.perkValue, 4000, 'ahamo poikatsu max 4000pt cap');

  // 3. ドコモ MAX 60歳以上割（最大3カ月間 +27GB・でんき/長期割除外・4カ月目以降は通常料金へ移行）
  const maxO60_28 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    dataGB: 20,
    ageGroup: 'senior60'
  }).find((p) => p.id === 'docomo_max_o60_28gb');
  assert.ok(maxO60_28, 'docomo_max_o60_28gb evaluated at 20GB for senior60');
  assert.equal(maxO60_28.is3MonthLimited, true);
  assert.equal(maxO60_28.firstYearPayment, 858, '1-3 months: 5698 - (1210+1210+550) - 1870 = 858');
  assert.equal(maxO60_28.months8To12Payment, 5148, '4+ months at 20GB: reverts to unlimited 8448 - 3300 = 5148');
  assert.equal(maxO60_28.monthlyPayment, 5148);

  const maxO60_30 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    dataGB: 30,
    ageGroup: 'senior60'
  }).find((p) => p.id === 'docomo_max_o60_30gb');
  assert.ok(maxO60_30, 'docomo_max_o60_30gb evaluated at 30GB for senior60');
  assert.equal(maxO60_30.firstYearPayment, 858, '1-3 months: 6798 - (1210+1210+550) - 2970 = 858');
  assert.equal(maxO60_30.months8To12Payment, 5148);

  const maxO60_unlim = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    dataGB: 100,
    ageGroup: 'senior60'
  }).find((p) => p.id === 'docomo_max_unlim');
  assert.ok(maxO60_unlim, 'docomo_max_unlim evaluated at 100GB for senior60');
  assert.equal(maxO60_unlim.is3MonthLimited, true);
  assert.equal(maxO60_unlim.firstYearPayment, 4928, '1-3 months unlimited: 8448 - (1210+1210+550) - 550 = 4928');
  assert.equal(maxO60_unlim.months8To12Payment, 5148, '4+ months unlimited: 8448 - 3300 = 5148');

  // 4. ドコモ ポイ活 20（〜20GB: 7,898円 -> フル割引4,818円、長期利用割は対象外）
  const poikatsu20 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseDocomoInput,
    dataGB: 20,
    monthlySpend: 50000
  }).find((p) => p.id === 'docomo_poikatsu_20_20gb');
  assert.ok(poikatsu20, 'docomo_poikatsu_20_20gb evaluated at 20GB');
  assert.equal(poikatsu20.monthlyPayment, 4818, 'poikatsu20 ~20GB full discount (no long-term) = 4818');
  assert.equal(poikatsu20.perkValue, 2500, 'poikatsu20 max 2500pt cap');
});

test('UQ & Y!mobile 2026-2027 Oyako Wari & PayPay Card Gold/Normal bonuses', () => {
  const baseInput = {
    dataGB: 20,
    ageGroup: 'u18',
    broadband: 'none',
    denki: 'none',
    docomoYears: 'none',
    familyCarrier: 'none',
    familyCount: 1,
    card: 'none',
    callType: 'none',
    allowAppCall: false,
    monthlySpend: 20000,
    currentBill: 5000,
    zouryoMode: 'auto',
    upgradeFrom: 'none',
    sbOuchiSumahoWari: false,
    needs: {}
  };

  // 1. UQ トクトクプラン2（〜30GB）: U18 自宅セット割 + au PAYカード -> 1年目 1,628円 / 2年目 2,728円
  const uqTokuHome = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    broadband: 'au',
    card: 'aupay'
  }).find((p) => p.id === 'uq_tokutoku2_30gb');
  assert.ok(uqTokuHome, 'uq_tokutoku2_30gb evaluated');
  assert.equal(uqTokuHome.firstYearPayment, 1628, 'UQ Tokutoku2 U18 + home + card = 1,628');
  assert.equal(uqTokuHome.monthlyPayment, 2728, 'UQ Tokutoku2 2nd year + home + card = 2,728');

  // UQ トクトクプラン2（〜30GB）: U18 家族セット割 + au PAYカード -> 1年目 2,178円 / 2年目 3,278円
  const uqTokuFam = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    familyCarrier: 'au',
    familyCount: 2,
    card: 'aupay'
  }).find((p) => p.id === 'uq_tokutoku2_30gb');
  assert.equal(uqTokuFam.firstYearPayment, 2178, 'UQ Tokutoku2 U18 + family + card = 2,178');
  assert.equal(uqTokuFam.monthlyPayment, 3278, 'UQ Tokutoku2 2nd year + family + card = 3,278');

  // 2. UQ コミコミプランバリュー: U18 親子応援割(-1,100) + コミコミおトク割(-660) = 2,068円（カードなし2年目 3,828円 / Gold 2年目 3,168円）
  const uqKomiNoCard = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, baseInput)
    .find((p) => p.id === 'uq_komikomi_value');
  assert.ok(uqKomiNoCard, 'uq_komikomi_value evaluated');
  assert.equal(uqKomiNoCard.firstYearPayment, 2068, 'UQ Komikomi U18 no card 1st year = 2,068');
  assert.equal(uqKomiNoCard.monthlyPayment, 3828, 'UQ Komikomi U18 no card 2nd year = 3,828');

  const uqKomiGold = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    card: 'aupay_gold'
  }).find((p) => p.id === 'uq_komikomi_value');
  assert.equal(uqKomiGold.firstYearPayment, 2068, 'UQ Komikomi U18 au PAY Gold 1st year = 2,068 (no double -660)');
  assert.equal(uqKomiGold.monthlyPayment, 3168, 'UQ Komikomi U18 au PAY Gold 2nd year = 3,168');

  // 3. Y!mobile シンプル3 M: U18 + SB光 + PayPayゴールド = 858円 / 1,958円; 通常PayPayカード = 1,078円 / 2,398円
  const ymMGold = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    broadband: 'softbank',
    card: 'paypay_gold'
  }).find((p) => p.id === 'ymobile_simple3_m');
  assert.ok(ymMGold, 'ymobile_simple3_m evaluated');
  assert.equal(ymMGold.firstYearPayment, 858, 'Y!mobile M U18 + SB BB + PayPay Gold 1st year = 858');
  assert.equal(ymMGold.monthlyPayment, 1958, 'Y!mobile M U18 + SB BB + PayPay Gold 2nd year = 1,958');

  const ymMNormal = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    broadband: 'softbank',
    card: 'paypay'
  }).find((p) => p.id === 'ymobile_simple3_m');
  assert.equal(ymMNormal.firstYearPayment, 1078, 'Y!mobile M U18 + SB BB + PayPay Normal 1st year = 1,078');
  assert.equal(ymMNormal.monthlyPayment, 2398, 'Y!mobile M U18 + SB BB + PayPay Normal 2nd year = 2,398');

  // U18が5GB選択時もシンプル3 M（30GB）が提案候補に含まれる
  const ymAt5GB = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    dataGB: 5,
    broadband: 'softbank',
    card: 'paypay'
  });
  const ymMAt5 = ymAt5GB.find((p) => p.id === 'ymobile_simple3_m');
  const ymSAt5 = ymAt5GB.find((p) => p.id === 'ymobile_simple3_s');
  assert.ok(ymMAt5, 'ymobile_simple3_m included for U18 at 5GB');
  assert.ok(ymSAt5, 'ymobile_simple3_s included for U18 at 5GB');
  assert.equal(ymSAt5.firstYearPayment, 1078, 'Y!mobile S U18 + SB BB + PayPay Normal 1st year = 1,078 (card bonus -220 only)');
  assert.equal(ymSAt5.monthlyPayment, 1298, 'Y!mobile S U18 + SB BB + PayPay Normal 2nd year = 1,298');

  // 4. Y!mobile シンプル3 L: U18 + SB光 + PayPayゴールド = 1,958円 / 3,058円
  const ymLGold = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    dataGB: 35,
    broadband: 'softbank',
    card: 'paypay_gold'
  }).find((p) => p.id === 'ymobile_simple3_l');
  assert.ok(ymLGold, 'ymobile_simple3_l evaluated at 35GB');
  assert.equal(ymLGold.firstYearPayment, 1958, 'Y!mobile L U18 + SB BB + PayPay Gold 1st year = 1,958');
  assert.equal(ymLGold.monthlyPayment, 3058, 'Y!mobile L U18 + SB BB + PayPay Gold 2nd year = 3,058');

  // 5. 大人（割引なし）のシンプル3 Mは超！おトク割のみ適用（3,278円 / 4,378円）、U18（割引なし）も重複不可で 3,278円
  const ymMAdultNoDisc = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    ageGroup: 'adult'
  }).find((p) => p.id === 'ymobile_simple3_m');
  assert.equal(ymMAdultNoDisc.firstYearPayment, 3278, 'Y!mobile M adult no set discount = 3,278 (超！おトク割)');
  assert.equal(ymMAdultNoDisc.monthlyPayment, 4378);

  const ymMU18NoDisc = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, baseInput)
    .find((p) => p.id === 'ymobile_simple3_m');
  assert.equal(ymMU18NoDisc.firstYearPayment, 3278, 'Y!mobile M U18 no set discount = 3,278 (Oyako Wari exclusive with 超！おトク割)');
  assert.equal(ymMU18NoDisc.monthlyPayment, 4378);
});

test('SoftBank Smartphone Debut Plan 2 (2026-11-18): 2-stage 3GB/30GB, family/PayPay discounts, Debut Set Wari & 60+ call', () => {
  assert.equal(INITIAL_SPREADSHEET_ROWS.find((r) => r.id === 'sb_debut_light_4gb'), undefined, 'old light 4GB removed');
  assert.equal(INITIAL_SPREADSHEET_ROWS.find((r) => r.id === 'sb_debut_basic_20gb'), undefined, 'old basic 20GB removed');

  const baseSbInput = {
    dataGB: 3,
    ageGroup: 'u18',
    broadband: 'softbank',
    denki: 'softbank',
    docomoYears: 'none',
    familyCarrier: 'softbank',
    familyCount: 3,
    card: 'paypay_gold',
    callType: 'none',
    allowAppCall: false,
    monthlySpend: 20000,
    currentBill: 5000,
    zouryoMode: 'auto',
    upgradeFrom: 'none',
    sbOuchiSumahoWari: false,
    needs: {}
  };

  // 1. U18 + 家族3回線 + PayPayゴールド: 〜3GB -> 2〜7カ月目 0円 / 8カ月目以降 858円（光・でんき割は併用不可）
  const debut3Gold = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, baseSbInput)
    .find((p) => p.id === 'sb_debut2_3gb');
  assert.ok(debut3Gold, 'sb_debut2_3gb evaluated at 3GB for u18');
  assert.equal(debut3Gold.is7MonthLimited, true);
  assert.equal(debut3Gold.firstYearPayment, 0, 'Debut2 ~3GB U18 + 3fam + PayPay Gold 2-7M = 0');
  assert.equal(debut3Gold.months8To12Payment, 858, 'Debut2 ~3GB 8M+ = 858');
  assert.equal(debut3Gold.monthlyPayment, 858);

  // 2. U18 + 家族3回線 + PayPayゴールド: 3〜30GB -> 2〜7カ月目 0円 / 8カ月目以降 3,146円
  const debut30Gold = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseSbInput,
    dataGB: 20
  }).find((p) => p.id === 'sb_debut2_30gb');
  assert.ok(debut30Gold, 'sb_debut2_30gb evaluated at 20GB for u18');
  assert.equal(debut30Gold.firstYearPayment, 0, 'Debut2 3-30GB U18 + 3fam + PayPay Gold 2-7M = 0');
  assert.equal(debut30Gold.months8To12Payment, 3146, 'Debut2 3-30GB 8M+ = 3,146');
  assert.equal(debut30Gold.monthlyPayment, 3146);

  // 3. U18 + 家族3回線 + 通常PayPayカード: 〜3GB -> 220円 / 1,078円; 3〜30GB -> 220円 / 3,366円
  const debut3Normal = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseSbInput,
    card: 'paypay'
  }).find((p) => p.id === 'sb_debut2_3gb');
  assert.equal(debut3Normal.firstYearPayment, 220);
  assert.equal(debut3Normal.monthlyPayment, 1078);

  const debut30Normal = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseSbInput,
    dataGB: 30,
    card: 'paypay'
  }).find((p) => p.id === 'sb_debut2_30gb');
  assert.equal(debut30Normal.firstYearPayment, 220);
  assert.equal(debut30Normal.monthlyPayment, 3366);

  // 4. U18 だが家族がSoftBankではない場合: デビューセット割は適用されず 1,958円 / 4,246円
  const debutNoFam = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseSbInput,
    familyCarrier: 'none',
    familyCount: 1,
    card: 'none'
  }).find((p) => p.id === 'sb_debut2_3gb');
  assert.equal(debutNoFam.firstYearPayment, 1958, 'No Debut Set Wari without SB family');
  assert.equal(debutNoFam.monthlyPayment, 1958);

  // 5. 60歳以上 + 家族3回線 + PayPayゴールド + 24時間かけ放題: 858円 + 880円(60歳以上通話おトク割) = 1,738円
  const debutSenior60 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseSbInput,
    ageGroup: 'senior60',
    callType: 'unlimited'
  }).find((p) => p.id === 'sb_debut2_3gb');
  assert.ok(debutSenior60, 'sb_debut2_3gb available for senior60');
  assert.equal(debutSenior60.callFee, 880, '60+ unlimited call option discounted to 880');
  assert.equal(debutSenior60.firstYearPayment, 1738, 'senior60 does not receive U18 Debut Set Wari');
  assert.equal(debutSenior60.monthlyPayment, 1738);

  // 6. 22歳 (u22) や大人 (adult) は対象外
  const debutU22 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseSbInput,
    ageGroup: 'u22'
  }).find((p) => p.id === 'sb_debut2_3gb');
  assert.equal(debutU22, undefined, 'u22 excluded from Smartphone Debut Plan 2');
});

test('Empty initial inputs: planEngine returns [] when dataGB is null and deviceEngine scores neutrally when modes are unset', () => {
  const emptyPlans = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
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
    needs: {}
  });
  assert.deepEqual(emptyPlans, [], 'no plans returned until dataGB is selected');

  const neutralDevices = scoreDevices(INITIAL_DEVICES, {
    selectedMakers: [...MAKERS],
    selectedCarriers: ['ALL'],
    gameMode: '',
    cameraMode: '',
    prioBattery: false,
    prioLight: false,
    prioCost: false,
    prioRom: false,
    prioSenior: false,
    prioFoldable: false
  });
  assert.equal(neutralDevices.length, INITIAL_DEVICES.length);
  for (const d of neutralDevices) {
    assert.ok(Number.isFinite(d.matchPercent) && d.matchPercent >= 20 && d.matchPercent <= 99);
  }
});

test('Plan engine: U22 discount exclusion & UQ->au upgrade discount', () => {
  const uqToAuInput = {
    dataGB: 50,
    ageGroup: 'adult',
    broadband: 'au',
    denki: 'au',
    docomoYears: 'none',
    familyCarrier: 'au',
    familyCount: 3,
    card: 'aupay',
    callType: 'none',
    allowAppCall: false,
    monthlySpend: 30000,
    currentBill: 4500,
    zouryoMode: 'auto',
    upgradeFrom: 'uq_to_au',
    sbOuchiSumahoWari: false,
    needs: {}
  };
  const results = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, uqToAuInput);
  const auPlan = results.find((p) => p.id.startsWith('au_value'));
  assert.ok(auPlan, 'au Value Link evaluated');
  assert.ok(
    auPlan.limitedDiscounts.some((d) => d.name.includes('UQ') && d.amount === 2640),
    'UQ->au 2640 discount applied'
  );

  const u22Input = {
    ...uqToAuInput,
    dataGB: 20,
    ageGroup: 'u22',
    broadband: 'docomo',
    denki: 'docomo',
    docomoYears: '20plus',
    familyCarrier: 'docomo',
    card: 'dcard_gold',
    upgradeFrom: 'none'
  };
  const u22Results = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, u22Input);
  const docomoU22_28 = u22Results.find((p) => p.id === 'docomo_max_u22_28gb');
  assert.ok(docomoU22_28, 'docomo_max_u22_28gb evaluated at 20GB');
  assert.ok(
    docomoU22_28.firstYearPayment < docomoU22_28.monthlyPayment,
    'first 7 months cheaper under U22 limited discount and bonus cap reset'
  );

  const u22At30 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, { ...u22Input, dataGB: 30 });
  const docomoU22_30 = u22At30.find((p) => p.id === 'docomo_max_u22_30gb');
  assert.ok(docomoU22_30, 'docomo_max_u22_30gb evaluated at 30GB');

  const customEstimated = enrichDeviceSpecs({
    id: 'custom_test_1',
    maker: 'GALAXY',
    brand: 'Samsung',
    name: 'Test Device',
    tier: 'Middle',
    price: 70000,
    rom: [128],
    ram: 8,
    antutuScore: 1200000,
    antutuGpuScore: 300000,
    scores: { cpu: 3.5, game: 3.0, camera: 3.5, battery: 4.0, cost: 4.5 }
  });
  assert.ok(customEstimated.geekbenchSingle > 0);
  assert.ok(customEstimated.threeDMarkWLE > 0);
  assert.equal(customEstimated.benchmarkEstimated, true);
});

test('Plan engine: SB Ouchi Sumaho Wari mutual exclusivity & Gold card continuation', () => {
  const sbGoldInput = {
    dataGB: 100,
    ageGroup: 'adult',
    broadband: 'softbank',
    denki: 'none',
    docomoYears: 'none',
    familyCarrier: 'none',
    familyCount: 1,
    card: 'paypay_gold',
    callType: 'none',
    allowAppCall: false,
    monthlySpend: 50000,
    currentBill: 9000,
    zouryoMode: 'auto',
    upgradeFrom: 'none',
    sbOuchiSumahoWari: true,
    needs: {}
  };
  const results = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, sbGoldInput);
  const sbPlan = results.find((p) => p.id.startsWith('sb_merihari') || p.ouchiSumaho1stYear > 0 || p.carrierKey === 'softbank');
  assert.ok(sbPlan, 'SoftBank plan exists');
  const ouchiPlan = results.find((p) =>
    p.discounts.some((d) => d.name.includes('おうちスマホ割'))
  );
  assert.ok(ouchiPlan, 'PayPay Gold 2nd year ongoing Ouchi Sumaho discount applied');
  assert.ok(
    ouchiPlan.limitedDiscounts.some((d) => d.name.includes('おうちスマホ割')),
    '1st year extra limited discount active'
  );
  assert.equal(
    ouchiPlan.discounts.some((d) => d.name.includes('家族割')),
    false,
    'Family discount excluded when Ouchi Sumaho is active'
  );
});

test('CSV round-trip & Google Sheets CSV URL normalization', () => {
  const csv = rowsToCSV(INITIAL_SPREADSHEET_ROWS);
  const parsed = parseCSVOrTSV(csv);
  assert.equal(parsed.length, INITIAL_SPREADSHEET_ROWS.length);
  assert.equal(parsed[0].name, INITIAL_SPREADSHEET_ROWS[0].name);
  assert.equal(parsed[0].basePrice, INITIAL_SPREADSHEET_ROWS[0].basePrice);

  const normalized = normalizeGoogleSheetCsvUrl(
    'https://docs.google.com/spreadsheets/d/abc123XYZ/edit#gid=456'
  );
  assert.equal(
    normalized,
    'https://docs.google.com/spreadsheets/d/abc123XYZ/export?format=csv&gid=456'
  );
});

test('Cross-OS scoring: iPhone 17e comparable to high-tier Android & pixel/we3 GPU traps flagged', () => {
  const proGamer = scoreDevices(INITIAL_DEVICES, {
    selectedMakers: [...MAKERS],
    selectedCarriers: ['ALL'],
    gameMode: 'pro',
    cameraMode: 'good',
    prioBattery: true,
    prioLight: false,
    prioCost: false,
    prioRom: true,
    prioSenior: false,
    prioFoldable: false
  });
  const topDevice = proGamer[0];
  assert.ok(topDevice.wle >= 5000, 'Top pro-gaming recommendation has high 3DMark WLE');
  assert.equal(
    proGamer.some((d) => d.warnings.some((w) => w.includes('予算上限'))),
    false,
    'No budget-cap warnings emitted'
  );

  const we3 = proGamer.find((d) => d.id === 'arrows_we3');
  assert.ok(we3, 'arrows_we3 found');
  assert.ok(we3.warnings.length > 0, 'arrows_we3 receives 3D gaming warning');

  const iphone17e = INITIAL_DEVICES.find((d) => d.id === 'iphone_17e');
  const galaxyS26 = INITIAL_DEVICES.find((d) => d.id === 'galaxy_s26');
  assert.ok(
    Math.abs(iphone17e.geekbenchSingle - galaxyS26.geekbenchSingle) < 100,
    'iPhone 17e GB6 Single within ~100pts of Galaxy S26'
  );
  assert.equal(getBenchmarkGrade(topDevice).grade, 'SS');
});

test('Carrier handling compatibility across main & online plans (ahamo/povo/uq/ymobile)', () => {
  const iphone17 = INITIAL_DEVICES.find((d) => d.id === 'iphone_17');
  assert.equal(evaluateCarrierHandling(iphone17, ['ahamo']).isCompatible, true);
  assert.equal(evaluateCarrierHandling(iphone17, ['povo']).isCompatible, true);
  assert.equal(evaluateCarrierHandling(iphone17, ['rakuten']).isCompatible, true);

  const galaxyA25 = INITIAL_DEVICES.find((d) => d.id === 'galaxy_a25');
  assert.equal(evaluateCarrierHandling(galaxyA25, ['docomo']).status, 'direct');
});

test('Combined proposal & customer memo generation (plan billing + SIM-free device range indicator)', () => {
  const persona = SALES_PERSONAS[1]; // iPhone/Pixel royal set
  assert.equal(persona.payment, undefined, 'Persona should not contain payment/installment settings');
  assert.equal(persona.device.budget, undefined, 'Persona should not contain device budget settings');
  assert.equal(persona.device.strictBudget, undefined, 'Persona should not contain strictBudget setting');
  const plans = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, persona.plan);
  const devices = scoreDevices(INITIAL_DEVICES, {
    ...persona.device,
    selectedMakers: persona.device.makers,
    selectedCarriers: [plans[0].carrierKey]
  });

  const proposal = buildCombinedProposal({
    plan: plans[0],
    device: devices[0],
    includeLimitedDiscount: true
  });
  assert.equal(proposal.planMonth1to7, plans[0].firstYearPayment);
  assert.equal(proposal.planMonth8to12, plans[0].months8To12Payment);
  assert.equal(proposal.planYear2Normal, plans[0].monthlyPayment);
  assert.equal(proposal.tierMeta.label, TIER_INFO[devices[0].tier].label);

  const memo = buildCustomerMemoText({
    plan: plans[0],
    device: devices[0],
    proposalSummary: proposal,
    currentBill: persona.plan.currentBill,
    includeLimitedDiscount: true
  });
  assert.ok(memo.includes('Geekbench 6'), 'Customer memo contains Geekbench 6');
  assert.ok(memo.includes('3DMark WLE'), 'Customer memo contains 3DMark WLE');
  assert.ok(memo.includes('SIMフリー参考'), 'Customer memo includes SIM-free tier reference');
  assert.ok(!memo.includes('残債'), 'Customer memo omits residual-value installment text');
  assert.ok(!memo.includes('2年間（24カ月）平均月額'), 'Customer memo omits combined installment average');

  for (const p of SALES_PERSONAS) {
    assert.equal(p.device.budget, undefined, `${p.id} has no budget`);
    assert.equal(p.device.strictBudget, undefined, `${p.id} has no strictBudget`);
    const ranked = scoreDevices(INITIAL_DEVICES, {
      ...p.device,
      selectedMakers: p.device.makers,
      selectedCarriers: ['ALL']
    });
    assert.ok(ranked.length > 0 && ranked[0].matchPercent >= 80, `${p.id} produces strong top match`);
  }

  const seniorTop = scoreDevices(INITIAL_DEVICES, {
    ...SALES_PERSONAS.find((p) => p.id === 'counter_senior').device,
    selectedMakers: SALES_PERSONAS.find((p) => p.id === 'counter_senior').device.makers,
    selectedCarriers: ['ALL']
  })[0];
  assert.equal(seniorTop.maker, 'シニアスマホ', 'Senior persona ranks dedicated senior phone #1');

  const costTop = scoreDevices(INITIAL_DEVICES, {
    ...SALES_PERSONAS.find((p) => p.id === 'counter_cost_cut').device,
    selectedMakers: SALES_PERSONAS.find((p) => p.id === 'counter_cost_cut').device.makers,
    selectedCarriers: ['ALL']
  })[0];
  assert.ok(costTop.tier === 'Entry' || costTop.tier === 'Middle', 'Cost-cut persona ranks Entry/Middle #1');

  const teleTop = scoreDevices(INITIAL_DEVICES, {
    ...SALES_PERSONAS.find((p) => p.id === 'counter_telephoto').device,
    selectedMakers: SALES_PERSONAS.find((p) => p.id === 'counter_telephoto').device.makers,
    selectedCarriers: ['ALL']
  })[0];
  assert.equal(teleTop.hasTelephoto, true, 'Telephoto persona ranks optical telephoto device #1');
});

test('2026-12 audit corrections: SoftBank/Y!mobile/au U18/LINEMO plans & device specs/prices', () => {
  const baseInput = {
    dataGB: 100,
    ageGroup: 'adult',
    broadband: 'softbank',
    denki: 'softbank',
    docomoYears: 'none',
    familyCarrier: 'softbank',
    familyCount: 3,
    card: 'paypay',
    callType: 'none',
    allowAppCall: false,
    monthlySpend: 40000,
    currentBill: 9000,
    zouryoMode: 'auto',
    upgradeFrom: 'none',
    sbOuchiSumahoWari: false,
    needs: {}
  };

  // 1. SoftBank テイガク無制限 & ペイトク2: PayPayカード通常 -330円, ペイトク2 ゴールド還元 +10%
  const sbNormalRes = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, baseInput);
  const teigaku = sbNormalRes.find((p) => p.id === 'sb_teigaku');
  const peitokuNormal = sbNormalRes.find((p) => p.id === 'sb_peitoku2');
  assert.ok(teigaku.discounts.some((d) => d.name.includes('カード') && d.amount === 330));
  assert.ok(peitokuNormal.discounts.some((d) => d.name.includes('カード') && d.amount === 330));

  const peitokuGold = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    card: 'paypay_gold',
    monthlySpend: 30000
  }).find((p) => p.id === 'sb_peitoku2');
  assert.equal(peitokuGold.perkValue, 3000, 'Peitoku 2 Gold +10% on 30,000 yen = 3,000pt');

  // 2. Y!mobile シンプル3 S/M: Sはでんき割対象外、Mは光割適用時にでんき(A)-110円を重複させない
  const ymS = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    dataGB: 5,
    broadband: 'none',
    familyCarrier: 'none',
    familyCount: 1,
    card: 'none',
    denki: 'softbank'
  }).find((p) => p.id === 'ymobile_simple3_s');
  assert.equal(ymS.monthlyPayment, 3278, 'Simple 3 S gets no Denki discount');

  const ymM = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    dataGB: 20,
    broadband: 'softbank',
    denki: 'softbank',
    card: 'paypay_gold'
  }).find((p) => p.id === 'ymobile_simple3_m');
  assert.equal(
    ymM.discounts.some((d) => d.name.includes('でんきセット(A)')),
    false,
    'Simple 3 M does not stack Denki Set (A) -110 on top of broadband discount'
  );
  assert.equal(ymM.monthlyPayment, 1958, 'Simple 3 M + SB BB + PayPay Gold = 1,958');

  // 3. au U18応援キャンペーン (〜10GB 1,078円 / 10〜20GB 2,728円) & 架空-1,650円割の削除
  const auU18At10 = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    dataGB: 10,
    ageGroup: 'u18',
    broadband: 'au',
    denki: 'none',
    familyCarrier: 'au',
    familyCount: 3,
    card: 'aupay'
  });
  const u18Low = auU18At10.find((p) => p.id === 'au_u18_value_3gb');
  assert.ok(u18Low, 'au_u18_value_3gb covers up to 10GB under U18 Support Campaign');
  assert.equal(u18Low.monthlyPayment, 1078);
  const auValuelink = auU18At10.find((p) => p.id === 'au_valuelink_unlim');
  assert.equal(auValuelink.limitedDiscounts.length, 0, 'no nonexistent -1,650 discount on au Value Link');

  const u18High = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
    ...baseInput,
    dataGB: 15,
    ageGroup: 'u18',
    broadband: 'au',
    denki: 'none',
    familyCarrier: 'au',
    familyCount: 3,
    card: 'aupay'
  }).find((p) => p.id === 'au_u18_value_20gb');
  assert.equal(u18High.firstYearPayment, 2728, 'no nonexistent -1,650 discount on au U18 Value 20GB');

  // 4. LINEMO 海外あんしん定額 無料対応
  for (const id of ['linemo_best_3gb', 'linemo_best_10gb', 'linemo_best_v']) {
    const row = INITIAL_SPREADSHEET_ROWS.find((r) => r.id === id);
    assert.equal(row.hasOverseasFree, true, `${id} supports free overseas roaming`);
  }

  // 5. 端末スペック・2026年10月価格改定の反映チェック
  const byId = (id) => INITIAL_DEVICES.find((d) => d.id === id);
  assert.equal(byId('pixel_10a').price, 92800);
  assert.equal(byId('pixel_10a').cpu, 'Google Tensor G4');
  assert.equal(byId('pixel_10a').brightness, 3000);
  assert.equal(byId('galaxy_s26_plus').price, 192130);
  assert.equal(byId('galaxy_s26_ultra').price, 239800);
  assert.equal(byId('basio_active3').brand, '京セラ (KYOCERA)');
  assert.equal(byId('arrows_we3').cpu, 'MediaTek Dimensity 6300');
  assert.equal(byId('arrows_we3').refreshRate, 120);
  assert.equal(byId('redmi_15').cpu, 'Snapdragon 6s Gen 3');
  assert.equal(byId('redmi_15').refreshRate, 144);
  assert.ok(byId('redmi_15').batteryText.includes('7,000mAh'));
  assert.equal(byId('aquos_r11').sdCard, '非対応');
  assert.equal(byId('aquos_r11').hasTelephoto, true);
  assert.equal(byId('aquos_sense11').osSupportEndYear, 2032);
  assert.equal(byId('natural_ai_phone').hasTelephoto, true);
  assert.ok(byId('natural_ai_phone').waterproof.includes('IP54'));
  assert.equal(byId('nubia_s2').cpu, 'UNISOC T8100');
  assert.equal(byId('nubia_flip3').cpu, 'MediaTek Dimensity 7400X');
  assert.equal(byId('nubia_fold').hasTelephoto, false);
  assert.equal(byId('motorola_edge60').price, 59800);
  assert.deepEqual(byId('motorola_edge60').carriers, ['uq']);

  // 6. 店頭販路ベースの取扱キャリア確認（オンライン限定SIMフリー枠・終売枠を除く）
  assert.deepEqual(byId('aquos_wish6').carriers, ['ymobile']);
  assert.equal(byId('aquos_wish6').refreshRate, 120);
  assert.deepEqual(byId('galaxy_a57').carriers, ['docomo', 'softbank']);
  assert.deepEqual(byId('xperia_10_viii').carriers, ['docomo', 'au', 'softbank']);
  assert.deepEqual(byId('aquos_r11').carriers, ['docomo', 'softbank']);
  assert.deepEqual(byId('arrows_alpha2').carriers, ['docomo']);
  assert.deepEqual(byId('arrows_we3').carriers, ['docomo', 'au', 'uq']);
  assert.deepEqual(byId('oppo_reno15a').carriers, ['ymobile', 'uq']);
  assert.deepEqual(byId('oppo_reno13a').carriers, ['au', 'ymobile', 'uq']);
  assert.deepEqual(byId('motorola_razr60_ultra').carriers, ['au']);
  assert.deepEqual(byId('find_x9').carriers, ['au']);
  assert.deepEqual(byId('redmi_15').carriers, ['softbank']);
  assert.deepEqual(byId('digno_bx3').carriers, ['softbank']);
  assert.deepEqual(byId('nubia_s2e').carriers, ['softbank', 'ymobile']);
  assert.deepEqual(byId('iphone_16').carriers, ['docomo', 'au', 'softbank', 'ymobile']);
});

test('Laptop mode: 11 makers (incl. HP & ASUS), 18 CPUs, diagnosis engine, and POP comparison trap alerts', () => {
  assert.equal(LAPTOP_MAKERS.length, 11);
  const makerIds = new Set(LAPTOP_MAKERS.map((m) => m.id));
  for (const req of [
    'lenovo',
    'fujitsu',
    'nec',
    'dell',
    'dynabook',
    'microsoft',
    'mouse',
    'vaio',
    'apple',
    'hp',
    'asus'
  ]) {
    assert.equal(makerIds.has(req), true, `maker ${req} exists`);
  }

  assert.equal(LAPTOP_CPUS.length, 32);
  for (const id of [
    'apple_m5_max',
    'apple_m6',
    'apple_a18_pro',
    'intel_ultra7_200h',
    'intel_ultra5_300',
    'intel_core7_hx',
    'intel_core7_u',
    'amd_ryzen_ai_max',
    'amd_ryzen9_hs',
    'amd_ryzen7_hs',
    'amd_ryzen7_u',
    'amd_ryzen5_7520u',
    'snapdragon_x2_elite',
    'snapdragon_x2_plus'
  ]) {
    assert.ok(LAPTOP_CPUS.some((c) => c.id === id), `CPU ${id} exists`);
  }
  assert.equal(LAPTOP_CPUS.find((c) => c.id === 'intel_ultra5_300')?.aiTier, 'copilot_plus');
  assert.equal(LAPTOP_CPUS.find((c) => c.id === 'amd_ryzen_ai_max')?.aiTier, 'copilot_plus');
  assert.equal(LAPTOP_CPUS.find((c) => c.id === 'intel_ultra7_200h')?.aiTier, 'npu_sub40');
  assert.equal(LAPTOP_CPUS.find((c) => c.id === 'snapdragon_x2_elite')?.npuTops, 80);
  assert.equal(LAPTOP_CPUS.find((c) => c.id === 'amd_ryzen7_hs')?.aiTier, 'npu_sub40');
  assert.equal(LAPTOP_CPUS.find((c) => c.id === 'amd_ryzen7_u')?.aiTier, 'none');
  assert.equal(LAPTOP_CPUS.find((c) => c.id === 'amd_ryzen_ai7')?.aiTier, 'copilot_plus');
  for (const cpu of LAPTOP_CPUS) {
    assert.ok(cpu.gbSingle > 0 && cpu.gbMulti > 0 && cpu.passmark > 0, `${cpu.id} has positive scores`);
  }

  // Empty initial state returns null
  assert.equal(diagnoseLaptopRecommendation(DEFAULT_PC_STATE), null);

  // Student with free university Office triggers duplicate-purchase warning
  const stuDiag = diagnoseLaptopRecommendation({
    useCase: 'student',
    mobility: 'daily',
    osPref: 'either',
    officeNeed: 'free_license',
    budget: '13_20',
    priorities: { light: true, battery: true }
  });
  assert.ok(stuDiag);
  assert.equal(stuDiag.officeAdvice.level, 'warning');
  assert.ok(stuDiag.officeAdvice.text.includes('Officeなしモデル'));
  assert.equal(stuDiag.recommendedMakers.length, 4);

  const memo = buildLaptopProposalMemo(stuDiag, { officeNeed: 'free_license' });
  assert.ok(memo.includes('Computer Navigator'));
  assert.ok(memo.includes('Officeなしモデル'));

  // Gaming + Mac warns Windows RTX required
  const gameMac = diagnoseLaptopRecommendation({
    useCase: 'gaming_stream',
    mobility: 'home',
    osPref: 'mac',
    officeNeed: 'none',
    budget: '13_20',
    priorities: {}
  });
  assert.ok(gameMac.warnings.some((w) => w.includes('Windows')));
  assert.ok(gameMac.recommendedSpec.gpu.includes('RTX'));

  // POP comparison flags N100 / RAM 8GB / SSD 256GB & Arm Windows traps
  const trapPreset = LAPTOP_POP_PRESETS.find((p) => p.id === 'budget_trap');
  const compared = compareLaptopPops(trapPreset.items);
  assert.equal(compared.items.length, 3);
  assert.ok(compared.items[0].alerts.some((a) => a.includes('RAM 8GB')));
  assert.ok(compared.items[0].alerts.some((a) => a.includes('SSD 256GB')));
  assert.ok(compared.items[0].alerts.some((a) => a.includes('エントリーCPU')));
  assert.ok(compared.items[1].totalScore > compared.items[0].totalScore);

  const stuPreset = LAPTOP_POP_PRESETS.find((p) => p.id === 'student_top3');
  const stuComp = compareLaptopPops(stuPreset.items);
  assert.ok(stuComp.items[1].alerts.some((a) => a.includes('Arm版Windows')));
  assert.equal(stuComp.bestMetrics.minWeight, 0.85);
  assert.equal(stuComp.items[1].aiStatus.code, 'copilot_plus');
  assert.equal(stuComp.items[2].aiStatus.code, 'apple_intelligence');

  // MacBook Neo vs Air vs Windows POP preset
  const neoPreset = LAPTOP_POP_PRESETS.find((p) => p.id === 'macbook_neo_compare');
  assert.ok(neoPreset, 'macbook_neo_compare preset exists');
  const neoComp = compareLaptopPops(neoPreset.items);
  assert.equal(neoComp.items[0].aiStatus.code, 'apple_intelligence');
  assert.ok(neoComp.items[0].alerts.some((a) => a.includes('MacBook Neo')));

  // Copilot+ PC priority & NPU 40 TOPS threshold verification
  const copilotDiag = diagnoseLaptopRecommendation({
    useCase: 'business_mobile',
    mobility: 'daily',
    osPref: 'windows',
    officeNeed: 'need',
    budget: '13_20',
    priorities: { copilotPlus: true }
  });
  assert.ok(copilotDiag.recommendedSpec.npu.includes('40 TOPS'));
  assert.ok(copilotDiag.npuAdvice.title.includes('Copilot+ PC'));

  // Core Ultra 5 225H/U (NPU 13 TOPS) is flagged as sub40 (not Copilot+ PC)
  assert.equal(compared.items[2].aiStatus.code, 'sub40');
  assert.ok(compared.items[2].alerts.some((a) => a.includes('40 TOPS未満')));

  // 40+ TOPS CPU paired with RAM 8GB fails Copilot+ PC requirement
  const ramShortComp = compareLaptopPops([
    {
      label: 'RAM不足機',
      maker: 'Lenovo',
      cpuId: 'intel_ultra5_v',
      ram: 8,
      ssd: 512,
      gpuId: 'integrated',
      screenSize: 14,
      weight: 1.2,
      office: 'none',
      price: 119800
    }
  ]);
  assert.equal(ramShortComp.items[0].aiStatus.code, 'ram_short');
  assert.ok(ramShortComp.items[0].alerts.some((a) => a.includes('RAM 16GB未満')));
});

test('au Smart Value & UQ Home Set Discount apply for @nifty光, CATV (J:COM), and regional power fiber', () => {
  const cases = [
    { broadband: 'au_nifty', auLabel: '@nifty光等', uqLabel: '@nifty光等' },
    { broadband: 'au_catv', auLabel: 'CATV', uqLabel: 'CATV' },
    { broadband: 'au_power', auLabel: '電力系光', uqLabel: '電力系光' }
  ];

  for (const tc of cases) {
    const results = evaluatePlansFromSpreadsheet(INITIAL_SPREADSHEET_ROWS, {
      dataGB: 20,
      ageGroup: 'general',
      broadband: tc.broadband,
      denki: 'none',
      docomoYears: 'none',
      familyCarrier: 'none',
      familyCount: 1,
      card: 'aupay',
      callType: 'none',
      allowAppCall: true,
      monthlySpend: 0,
      needs: {}
    });

    const auPlan = results.find((p) => p.id === 'au_valuelink_unlim');
    const uqPlan = results.find((p) => p.id === 'uq_tokutoku2_30gb');
    const docomoPlan = results.find((p) => p.id === 'docomo_max_unlim');
    const ymPlan = results.find((p) => p.id === 'ymobile_simple3_m');

    assert.ok(auPlan, `au plan exists for ${tc.broadband}`);
    assert.ok(
      auPlan.discounts.some(
        (d) => d.name.includes('auスマートバリュー') && d.name.includes(tc.auLabel) && d.amount === 1100
      ),
      `au Smart Value (-1,100) applies for ${tc.broadband}`
    );

    assert.ok(uqPlan, `UQ plan exists for ${tc.broadband}`);
    assert.ok(
      uqPlan.discounts.some(
        (d) => d.name.includes('自宅セット割') && d.name.includes(tc.uqLabel) && d.amount === 1100
      ),
      `UQ Home Set Discount (-1,100) applies for ${tc.broadband}`
    );
    assert.equal(uqPlan.monthlyPayment, 2728, `UQ Tokutoku 2 (30GB) is 2,728 yen for ${tc.broadband}`);

    // Should NOT trigger docomo or SoftBank/Y!mobile broadband discounts
    if (docomoPlan) {
      assert.ok(
        !docomoPlan.discounts.some((d) => d.name.includes('光回線')),
        `docomo broadband discount must not apply for ${tc.broadband}`
      );
    }
    if (ymPlan) {
      assert.ok(
        !ymPlan.discounts.some((d) => d.name.includes('光セット')),
        `Y!mobile broadband discount must not apply for ${tc.broadband}`
      );
    }
  }
});



