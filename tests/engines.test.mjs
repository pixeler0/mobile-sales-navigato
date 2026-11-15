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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PHONES_ASSET_DIR = path.resolve(__dirname, '../src/assets/phones');

test('Official phone assets: all 49 devices have valid bundled PNG assets, official metadata, and Canvas/pure-JS decode', async () => {
  assert.equal(INITIAL_DEVICES.length, 49);
  const sourceKeys = Object.keys(OFFICIAL_IMAGE_SOURCES);
  assert.equal(sourceKeys.length, 49);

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

    // Verify pure-JS inflate fallback matches DecompressionStream across all 49 assets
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

test('Data integrity: 38 plans and 49 devices with fixed OPPO Find X9 maker', () => {
  assert.equal(INITIAL_SPREADSHEET_ROWS.length, 38);
  assert.equal(INITIAL_DEVICES.length, 49);

  const findX9 = INITIAL_DEVICES.find((d) => d.id === 'find_x9');
  assert.ok(findX9, 'find_x9 exists');
  assert.equal(findX9.maker, 'OPPO');
  assert.equal(findX9.brand, 'OPPO');

  for (const dev of INITIAL_DEVICES) {
    assert.ok(dev.geekbenchSingle > 0, `${dev.id} has geekbenchSingle`);
    assert.ok(dev.geekbenchMulti > 0, `${dev.id} has geekbenchMulti`);
    assert.ok(dev.threeDMarkWLE > 0, `${dev.id} has threeDMarkWLE`);
    assert.ok(dev.threeDMarkStability > 0, `${dev.id} has threeDMarkStability`);
    assert.ok(dev.threeDMarkSustained > 0, `${dev.id} has threeDMarkSustained`);
    assert.ok(dev.os === 'iOS' || dev.os === 'Android', `${dev.id} has OS`);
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
