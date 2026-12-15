import { LAPTOP_CPUS, LAPTOP_GPUS, LAPTOP_MAKERS } from '../data/laptops.js';

export const DEFAULT_PC_STATE = {
  useCase: '',
  mobility: '',
  osPref: '',
  officeNeed: '',
  budget: '',
  priorities: {
    light: false,
    bigscreen: false,
    battery: false,
    oled: false,
    support: false,
    ports: false,
    copilotPlus: false
  }
};

const CPU_BY_ID = Object.fromEntries(LAPTOP_CPUS.map((c) => [c.id, c]));
const GPU_BY_ID = Object.fromEntries(LAPTOP_GPUS.map((g) => [g.id, g]));

export function getCpuById(id) {
  return CPU_BY_ID[id] || LAPTOP_CPUS[0];
}

export function getGpuById(id) {
  return GPU_BY_ID[id] || LAPTOP_GPUS[0];
}

/**
 * 用途ヒアリングから「最低ライン」「4〜5年快適・推奨ライン」、Office/OSアドバイス、おすすめメーカーTOP4を算出
 * 初期入力なし（useCase未選択）時は null を返す
 */
export function diagnoseLaptopRecommendation(input) {
  if (!input || !input.useCase) return null;

  const {
    useCase,
    mobility = 'sometimes',
    osPref = 'either',
    officeNeed = '',
    budget = '',
    priorities = {}
  } = input;

  const isMac = osPref === 'mac';
  const isGaming = useCase === 'gaming_stream';
  const isCreator = useCase === 'photo_video';
  const isDev = useCase === 'programming';
  const isDailyCarry = mobility === 'daily' || Boolean(priorities.light);
  const isHomeBig = mobility === 'home' || Boolean(priorities.bigscreen);

  // 1. 用途別の基準スペック（最低ライン / 推奨ライン）
  const baseByUseCase = {
    office_web: {
      title: 'ネット・書類作成・家計簿向け',
      minCpu: isMac ? 'Apple A18 Pro（MacBook Neo 11.98万〜）' : 'Core 3 / Ryzen 3（長期利用ならCore 5 / Ryzen 5推奨）',
      recCpu: isMac ? 'Apple A18 Pro (Neo 512GB) / Apple M5 (Air)' : 'Core Ultra 5 / Core 5 / Ryzen 5（最新〜1世代前）',
      minRam: isMac ? '8GB（MacBook Neo固定／多重作業ならAir 16GB）' : '8GB（※4年使うなら16GB推奨）',
      recRam: isMac ? '16GB（MacBook Air標準／ライト用途ならNeo 8GBも可）' : '16GB',
      minSsd: '256GB（※Neoは512GBのみTouch ID搭載）',
      recSsd: '512GB',
      gpu: '内蔵GPUで十分',
      priceBand: isMac ? '12〜23万円（Neo 11.98万〜 / Air 22.48万〜）' : '8〜14万円',
      talk: '「ネットや書類作成中心でも、今のWindowsはメモリ16GB・SSD 512GBあると4〜5年後もサクサク使えます。Mac希望で予算を抑えるなら11.98万円〜のMacBook Neo（A18 Pro・8GB固定）、長く余裕を持つならMacBook Air（M5・16GB）を比較案内しましょう」'
    },
    student: {
      title: '大学・就活・レポート＆Zoom向け（4年間安心構成）',
      minCpu: isMac ? 'Apple A18 Pro (Neo) / M4' : 'Core 5 / Ryzen 5 / Snapdragon X Plus（※学部ソフト確認）',
      recCpu: isMac ? 'Apple M5 / M4（予算重視の文系ならNeo 512GBも候補）' : 'Core Ultra 5 (V/H) / Ryzen AI 5・7',
      minRam: isMac ? '16GB推奨（MacBook Neoは8GB固定のため用途確認）' : '16GB（Zoom＋ブラウザ＋Office同時使用の必須ライン）',
      recRam: '16GB（理工系・動画編集もするなら24〜32GB）',
      minSsd: '512GB',
      recSsd: '512GB〜1TB',
      gpu: '内蔵GPU（建築CAD・3D・ゲームも行う場合のみRTX）',
      priceBand: isMac ? '12〜23万円（Neo 11.98万〜 / Air 22.48万〜）' : '11〜19万円',
      talk: '「大学4年間はZoom・ブラウザ多数タブ・レポートを同時に開くため、メモリ16GB・SSD 512GBが標準ラインです。予算重視でMac希望ならMacBook Neo（512GB・Touch ID付 13.78万円）も人気ですが8GB固定なので、重い作業がある方はAir（16GB）をおすすめします」'
    },
    business_mobile: {
      title: '仕事・テレワーク・営業持ち運び向け',
      minCpu: isMac ? 'Apple M4 / A18 Pro (軽作業)' : 'Core Ultra 5 / Core 5 / Ryzen 5',
      recCpu: isMac ? 'Apple M5' : 'Core Ultra 5・7 (V系省電力) / Ryzen AI 7',
      minRam: '16GB',
      recRam: '16GB〜32GB（大量Excel・複数アプリ常駐なら32GB）',
      minSsd: '512GB',
      recSsd: '512GB〜1TB',
      gpu: '内蔵GPUで十分',
      priceBand: isMac ? '22〜27万円（Air 16GB標準）' : '13〜22万円',
      talk: '「仕事用はWeb会議の安定性・電池持ち・端子の使いやすさが生産性に直結します。省電力なCore Ultra V系やRyzen AI、軽さ重視なら1kg前後のモバイル機がおすすめです」'
    },
    photo_video: {
      title: '写真RAW現像・動画編集クリエイター向け',
      minCpu: isMac ? 'Apple M4 / M5' : 'Core Ultra 7 (H系) / Ryzen AI 7・9',
      recCpu: isMac ? 'Apple M5 Pro / M5' : 'Core Ultra 7・9 (H系) / Ryzen AI 9 ＋ RTX',
      minRam: isMac ? '16GB〜24GB（ユニファイドメモリ）' : '16GB（※4K編集は32GB推奨）',
      recRam: isMac ? '24GB〜36GB' : '32GB',
      minSsd: '512GB（※外付けSSD併用前提）',
      recSsd: '1TB以上',
      gpu: isMac ? 'Apple M5 / M5 Pro 内蔵GPU（動画エンジン強力）' : 'フルHD中心＝高性能内蔵GPU可 ／ 本格4K編集＝RTX 4050/5060以上',
      priceBand: '18〜30万円',
      talk: '「動画編集やRAW現像は“メモリ容量”と“書き出し用のグラフィック性能”、さらに色の正確な液晶（OLEDや広色域IPS）が重要です。後からメモリ増設できない機種が多いため、最初から24〜32GBを選ぶと後悔しません」'
    },
    gaming_stream: {
      title: '3Dゲーム・配信・3DCG制作向け',
      minCpu: 'Core Ultra 5・7 (H系) / Ryzen 7 (HS系) ※Windows推奨',
      recCpu: 'Core Ultra 7・9 (H系) / Ryzen AI 9 (H系)',
      minRam: '16GB',
      recRam: '32GB（ゲーム＋配信ソフトOBS＋Discord同時起動）',
      minSsd: '512GB（大型タイトル3〜4本で満杯に注意）',
      recSsd: '1TB以上',
      gpu: '専用GPU必須：最低 RTX 4050/5050 ／ 推奨 RTX 4060/5060/5070 Laptop',
      priceBand: '16〜30万円',
      talk: '「3DゲームはCPUよりも専用グラフィック（GeForce RTX）のグレードが快適さを決めます。内蔵GPU機では最新ゲームが動かないため、最低でもRTX 4050/5050以上、配信や高画質ならRTX 5060以上＋メモリ32GBがおすすめです」'
    },
    programming: {
      title: 'プログラミング・IT開発・理工系学習向け',
      minCpu: isMac ? 'Apple M4' : 'Core Ultra 5 / Ryzen AI 5・7',
      recCpu: isMac ? 'Apple M5 / M5 Pro' : 'Core Ultra 7 (H/V) / Ryzen AI 7・9',
      minRam: '16GB（エディタ＋仮想環境＋ブラウザ）',
      recRam: '24GB〜32GB（Docker・AI開発・Android開発に余裕）',
      minSsd: '512GB',
      recSsd: '1TB',
      gpu: 'Web/アプリ開発は内蔵GPUで可（機械学習・3D開発のみRTX推奨）',
      priceBand: '15〜26万円',
      talk: '「開発ツールや仮想環境（Docker等）はメモリを多く消費するため、予算が許せばメモリ24〜32GBと縦に広い16:10や3:2画面を選ぶとコードの視認性と作業効率が大きく変わります」'
    }
  };

  const base = baseByUseCase[useCase] || baseByUseCase.office_web;

  // 2. 画面サイズ・重量アドバイス
  let screenAndWeight = '14型（16:10縦広画面） / 約1.2〜1.4kg（自宅と持ち運びの万能サイズ）';
  if (isGaming) {
    screenAndWeight = '15.6〜16型（120Hz〜165Hz高リフレッシュレート） / 約1.9〜2.4kg（冷却重視）';
  } else if (isDailyCarry) {
    screenAndWeight = '13〜14型（非光沢または3:2比率） / 約0.8〜1.3kg（毎日カバンに入れても疲れにくい軽さ）';
  } else if (isHomeBig) {
    screenAndWeight = '15.6〜16型（テンキー付き・大きな文字で見やすい） / 約1.6〜2.0kg';
  }

  // 3. Officeアドバイス
  let officeAdvice = {
    level: 'info',
    title: 'Microsoft Office の選び方チェック',
    text: '店頭モデル付属の買い切り版（Home & Business）は初期費用が＋2〜3万円ほど上がります。複数台・スマホ連携・OneDrive 1TBが必要ならサブスク「Microsoft 365」も比較しましょう。'
  };
  if (officeNeed === 'free_license') {
    officeAdvice = {
      level: 'warning',
      title: '【重要】Office重複購入を防ぎましょう！',
      text: '大学（Microsoft 365 Education）や職場の無料ライセンスがある場合、Office付属モデルは2〜3万円のムダになります。必ず「Officeなしモデル」をご案内ください。'
    };
  } else if (officeNeed === 'need') {
    officeAdvice = {
      level: 'tip',
      title: 'Office必要時の確認ポイント',
      text: '大学生・教職員の場合は無料配布がないか念のため確認を。個人購入なら「1台永続の買い切り版」か「常に最新＆クラウド1TB付きのMicrosoft 365」のどちらが合うか提案しましょう。'
    };
  } else if (officeNeed === 'none') {
    officeAdvice = {
      level: 'info',
      title: 'Office不要なら同予算で1ランク上のスペックが狙えます',
      text: 'Googleドキュメント／スプレッドシートやApple標準アプリで足りる場合、Officeなしモデルを選ぶことで浮いた2〜3万円をRAM増量や軽量モデルに回せます。'
    };
  }

  // 4. OSアドバイス
  const warnings = [];
  let osAdvice =
    'Windowsは対応ソフト・周辺機器・価格帯の幅広さが強み。iPhone連携や静音・電池持ちを重視するならMacBook Airも有力候補です。';
  if (isGaming && isMac) {
    osAdvice =
      '【OS要注意】最新3Dゲームの多くはWindows専用です。Mac希望でもPCゲーム目的ならWindows（GeForce RTX搭載機）を強く推奨します。';
    warnings.push('3Dゲーム用途でMacを選択中：Windows専用タイトルが大半のためWindows（RTX搭載機）を案内してください。');
  } else if (isGaming) {
    osAdvice = '3Dゲーム・配信用途は対応タイトル数・GPU選択肢ともにWindows（x86：Intel/AMD＋GeForce RTX）一択です。';
  } else if (isMac) {
    osAdvice =
      'MacBook（Apple Silicon）はユニファイドメモリの効率が高く、バッテリー駆動でも性能が落ちません。大学・職場でWindows専用ソフト（Access・マクロ・専用CAD等）の指定がないかだけ必ず確認しましょう。';
    if (useCase === 'student' || useCase === 'business_mobile') {
      warnings.push('Mac案内前の必須確認：大学学部や職場のWindows専用ソフト指定がないか確認してください。');
    }
  } else if (osPref === 'windows') {
    osAdvice =
      'WindowsはIntel / AMD（x86）なら既存ソフト・プリンタの互換性が高く安心。Snapdragon X（Arm版）は電池持ち抜群ですが、特殊ソフトや古い周辺機器の互換性を事前確認しましょう。';
  }

  if (budget === 'under_8' && (isGaming || isCreator || isDev)) {
    warnings.push('ご予算8万円未満では動画編集・ゲーム・開発に必要なスペック（RAM 16GB＋高性能CPU/GPU）を満たしにくいため、予算帯のすり合わせが必要です。');
  }
  if (budget === 'under_8' && useCase === 'student') {
    warnings.push('8万円未満の激安機はIntel N100・RAM 8GBが多く大学4年間では不足しがちです。10万円前後のRyzen 5 / Core 5・RAM 16GB機との差を丁寧に説明しましょう。');
  }
  if (priorities.oled) {
    warnings.push('有機EL（OLED）は発色が非常に美しい反面、光沢パネルが多いため、文字作業中心で映り込みが気になる方は非光沢IPSとも比較案内が親切です。');
  }
  if (priorities.copilotPlus && isMac) {
    warnings.push('MacはWindowsの「Copilot+ PC」ではなく、Apple独自AI基盤「Apple Intelligence（Neural Engine）」対応となります。用途に合うAI環境を確認しましょう。');
  }
  if (priorities.copilotPlus && budget === 'under_8') {
    warnings.push('Copilot+ PC（NPU 40 TOPS以上＋RAM 16GB以上）は実売10万円台前半〜が中心のため、8万円未満では要件を満たしにくくなります。');
  }

  // 4.5 NPU・Copilot+ PCアドバイス
  const wantsCopilotPlus = Boolean(priorities.copilotPlus);
  let recNpu = isMac
    ? 'Apple Neural Engine（35〜48 TOPS級 / Apple Intelligence対応：Neo・Air・Pro全機種）'
    : 'NPU 40 TOPS以上（Copilot+ PC対応）があると将来安心／通常用途は非搭載でも可';
  let npuAdvice = {
    title: 'Copilot+ PC ＆ NPU の案内ポイント',
    text: 'ChatGPTやGemini等のクラウドAIはNPU非搭載PCでも利用可能です。一方、Copilot+ PC（NPU 40 TOPS以上＋RAM 16GB＋SSD 256GB以上）は、Web会議の背景ぼかし・ライブ翻訳・AI検索等を省電力でローカル処理でき、将来性・電池持ちに優れます。'
  };
  if (isMac) {
    npuAdvice = {
      title: 'Apple Neural Engine（Apple Intelligence）',
      text: 'MacBook（NeoのA18 Pro〜Air/ProのM4・M5）はWindowsのCopilot+ PCとは別枠ですが、高性能Neural Engineにより全シリーズでApple Intelligenceに対応。ただしNeoは8GB固定のため重いローカルAIや多重作業はAir/Pro（16GB〜）推奨です。'
    };
  } else if (wantsCopilotPlus) {
    recNpu = 'NPU 40 TOPS以上 必須（Core Ultra 200V系 / Ryzen AI 300系 / Snapdragon X系）＋ RAM 16GB以上';
    npuAdvice = {
      title: '【Copilot+ PC 指定】40 TOPS以上の確認が必須！',
      text: '公式要件は「NPU 40 TOPS以上・RAM 16GB以上・SSD 256GB以上」です。同じCore Ultraでも200H/200U系（13 TOPS）や100番台（11 TOPS）は対象外のため、200V系・Ryzen AI 300系・Snapdragon X系を選んで案内しましょう。'
    };
  }

  const effectiveRecCpu =
    wantsCopilotPlus && !isMac && !isGaming
      ? 'Core Ultra 5/7 (200V系・300番台) / Ryzen AI 5・7・9 (300系) / Snapdragon X'
      : base.recCpu;

  // 5. おすすめメーカー TOP4 選出
  const scoredMakers = LAPTOP_MAKERS.map((m) => {
    let score = 50;
    const reasons = [];

    // OS適合
    if (osPref === 'mac') {
      if (m.id === 'apple') {
        score += 45;
        reasons.push('ご希望のmacOS（Apple Silicon）');
      } else {
        score -= 40;
      }
    } else if (osPref === 'windows') {
      if (m.id === 'apple') {
        score -= 45;
      } else {
        score += 10;
      }
    }

    // 用途適合
    if (useCase === 'gaming_stream') {
      if (m.tags.includes('game')) {
        score += 30;
        reasons.push('専用RTXゲーミングシリーズ展開');
      } else if (m.id === 'apple') {
        score -= 35;
      } else {
        score -= 10;
      }
    }
    if (useCase === 'photo_video') {
      if (m.tags.includes('creator') || m.tags.includes('oled')) {
        score += 24;
        reasons.push('動画・写真クリエイター向け高精細＆高性能機あり');
      }
    }
    if (useCase === 'student' && m.tags.includes('student')) {
      score += 16;
      reasons.push('大学生に人気の定番ラインナップ');
    }
    if (useCase === 'business_mobile' && m.tags.includes('business')) {
      score += 18;
      reasons.push('ビジネス・テレワーク実績豊富');
    }
    if (useCase === 'programming' && (m.id === 'apple' || m.id === 'lenovo' || m.id === 'dell' || m.id === 'asus' || m.id === 'mouse')) {
      score += 15;
      reasons.push('開発者・理工系に定番の構成');
    }
    if (useCase === 'office_web' && (m.tags.includes('cost') || m.tags.includes('support'))) {
      score += 14;
      reasons.push('普段使い・事務用途で選びやすい');
    }

    // 携帯性・重視ポイント
    if (isDailyCarry && m.tags.includes('light')) {
      score += 18;
      reasons.push('軽量モバイル機の選択肢が充実');
    }
    if (isHomeBig && (m.tags.includes('bigscreen') || m.id === 'nec' || m.id === 'lenovo' || m.id === 'mouse' || m.id === 'dell')) {
      score += 12;
      reasons.push('15.6〜16型の大画面モデルが豊富');
    }
    if (priorities.battery && (m.tags.includes('battery') || m.id === 'apple' || m.id === 'microsoft' || m.id === 'fujitsu' || m.id === 'dynabook')) {
      score += 14;
      reasons.push('長時間バッテリー駆動モデルが強み');
    }
    if (priorities.oled && m.tags.includes('oled')) {
      score += 20;
      reasons.push('美しい有機EL（OLED）液晶モデルを展開');
    }
    if (priorities.support && m.tags.includes('support')) {
      score += 22;
      reasons.push('国内サポート・長期保証が手厚い');
    }
    if (priorities.ports && m.tags.includes('ports')) {
      score += 18;
      reasons.push('HDMI・有線LANなど実用端子が充実');
    }
    if (wantsCopilotPlus && ['microsoft', 'lenovo', 'hp', 'asus', 'dell', 'fujitsu'].includes(m.id)) {
      score += 18;
      reasons.push('Copilot+ PC（NPU 40 TOPS超）主力展開');
    }

    // 予算適合
    if ((budget === 'under_8' || budget === '8_13') && m.tags.includes('cost')) {
      score += 18;
      reasons.push('予算を抑えやすい高コスパ構成');
    }
    if (budget === 'under_8' && (m.id === 'vaio' || m.id === 'apple' || m.id === 'microsoft')) {
      score -= 12;
    } else if (budget === '8_13' && (m.id === 'vaio' || m.id === 'microsoft')) {
      score -= 12;
    }

    return {
      ...m,
      matchScore: Math.max(10, Math.min(99, score)),
      matchReasons: reasons.slice(0, 3)
    };
  })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4);

  return {
    title: base.title,
    minimumSpec: {
      cpu: base.minCpu,
      ram: base.minRam,
      ssd: base.minSsd
    },
    recommendedSpec: {
      cpu: effectiveRecCpu,
      ram: base.recRam,
      ssd: base.recSsd,
      gpu: base.gpu,
      npu: recNpu,
      screenAndWeight,
      priceBand: base.priceBand
    },
    officeAdvice,
    osAdvice,
    npuAdvice,
    warnings,
    salesTalk: base.talk,
    recommendedMakers: scoredMakers
  };
}

/**
 * 店頭POPの1台分のスペックを6軸（1.0〜5.0）で評価し、自動落とし穴警告とおすすめ層を生成
 */
export function evaluateLaptopPopItem(item) {
  const cpu = getCpuById(item.cpuId);
  const gpu = getGpuById(item.gpuId);
  const isApple = cpu.vendor === 'Apple' || (item.maker || '').includes('Apple');
  const ram = Number(item.ram) || 16;
  const ssd = Number(item.ssd) || 512;
  const screenSize = Number(item.screenSize) || 14.0;
  const weight = Number(item.weight) || 1.3;
  const price = Number(item.price) || 120000;

  // 1. CPU性能 (1〜5)
  const cpuRaw = cpu.gbSingle * 0.45 + cpu.gbMulti * 0.14;
  let cpuScore = 2.0;
  if (cpuRaw >= 3900) cpuScore = 5.0;
  else if (cpuRaw >= 3100) cpuScore = 4.5;
  else if (cpuRaw >= 2500) cpuScore = 4.0;
  else if (cpuRaw >= 2000) cpuScore = 3.5;
  else if (cpuRaw >= 1500) cpuScore = 2.5;
  else cpuScore = 1.5;

  // 2. RAM評価 (1〜5) — Macのユニファイドメモリ効率を適正考慮
  let ramScore = 3.5;
  if (ram >= 32) ramScore = 5.0;
  else if (ram >= 24) ramScore = 4.5;
  else if (ram >= 16) ramScore = isApple ? 4.5 : 4.0;
  else if (ram >= 12) ramScore = 3.0;
  else ramScore = isApple ? 2.5 : 1.5;

  // 3. グラフィックス性能 (1〜5)
  const gpuComposite = cpu.igpuScore + gpu.scoreBonus;
  let gpuScore = 2.0;
  if (gpuComposite >= 95) gpuScore = 5.0;
  else if (gpuComposite >= 75) gpuScore = 4.5;
  else if (gpuComposite >= 55) gpuScore = 3.5;
  else if (gpuComposite >= 38) gpuScore = 3.0;
  else if (gpuComposite >= 20) gpuScore = 2.0;
  else gpuScore = 1.5;

  // 4. 携帯性（重量＋電池持ち） (1〜5)
  let weightPts = 3.0;
  if (weight <= 1.0) weightPts = 5.0;
  else if (weight <= 1.25) weightPts = 4.5;
  else if (weight <= 1.45) weightPts = 3.5;
  else if (weight <= 1.75) weightPts = 2.5;
  else weightPts = 1.5;
  const portabilityScore = Math.round(((weightPts * 0.7 + cpu.batteryScore * 0.3) * 2)) / 2;

  // 5. 保存容量・実用余裕 (1〜5)
  let storageScore = 3.5;
  if (ssd >= 2048) storageScore = 5.0;
  else if (ssd >= 1024) storageScore = 4.5;
  else if (ssd >= 512) storageScore = 4.0;
  else storageScore = 2.0;

  // 6. コスパ評価 (1〜5)
  const effectivePrice = item.office === 'included' ? Math.max(40000, price - 25000) : price;
  const specPower = cpuScore * 22 + ramScore * 16 + gpuScore * 14 + storageScore * 10 + portabilityScore * 10;
  const valueRatio = specPower / (effectivePrice / 10000);
  let costScore = 3.0;
  if (valueRatio >= 26) costScore = 5.0;
  else if (valueRatio >= 21) costScore = 4.5;
  else if (valueRatio >= 16) costScore = 4.0;
  else if (valueRatio >= 12) costScore = 3.0;
  else if (valueRatio >= 9) costScore = 2.5;
  else costScore = 2.0;

  const scores = {
    cpu: cpuScore,
    ram: ramScore,
    gpu: gpuScore,
    portability: portabilityScore,
    storage: storageScore,
    cost: costScore
  };

  const totalScore = Math.round(
    ((cpuScore * 0.25 + ramScore * 0.22 + gpuScore * 0.14 + portabilityScore * 0.14 + storageScore * 0.11 + costScore * 0.14) / 5) * 100
  );

  // 自動落とし穴警告
  const alerts = [];
  if (!isApple && ram <= 8) {
    alerts.push('WindowsでRAM 8GB：複数タブ＋Zoom＋Officeで動作が重くなりやすく、4年利用には不足気味です。');
  }
  if (ssd <= 256) {
    alerts.push('SSD 256GB：OSと基本アプリだけで半分近く使うため、写真・動画が多いとすぐ容量不足になります。');
  }
  if (cpu.id === 'intel_n150' || cpu.id === 'amd_ryzen3_u') {
    alerts.push(`${cpu.shortName}（エントリーCPU）：ネット・動画視聴中心向け。マルチタスクや大学4年間・動画編集には力不足です。`);
  }
  if (cpu.id === 'amd_ryzen5_7520u') {
    alerts.push('Ryzen 5 7520U（型番の罠）：Ryzen 5表記ですが4コア旧Zen2設計で実力はRyzen 3相当。大学4年間や仕事メインにはRyzen 5 7530U以上を推奨します。');
  }
  if (cpu.arch === 'Arm (Windows)') {
    alerts.push('Arm版Windows（Snapdragon X）：電池持ち抜群ですが、一部プリンタ・古い業務ソフト・PCゲームの互換性確認が必須です。');
  }
  if (cpu.id === 'apple_a18_pro') {
    alerts.push(
      'MacBook Neo（A18 Pro）：メモリ8GB固定・Touch IDは512GBモデルのみ・キーボードバックライト非搭載・外部画面1台まで。ライト作業は快適ですが多重作業や重い動画編集はAir（16GB）以上を案内しましょう。'
    );
  }
  if (isApple) {
    alerts.push('macOS：ユニファイドメモリ効率が高く快適ですが、大学・職場でWindows専用ソフト指定がないか確認してください。');
  }
  if ((item.maker || '').includes('Microsoft') && (item.label || '').toLowerCase().includes('pro')) {
    alerts.push('Surface Pro系はキーボード・ペン別売りのため、総額（＋3〜5万円）もあわせて案内しましょう。');
  }
  if (weight >= 1.8) {
    alerts.push(`重量約${weight.toFixed(2)}kg：自宅据え置き向き。毎日通学・通勤で持ち歩く用途には重めです。`);
  }

  // AI / NPU（Copilot+ PC / Apple Intelligence）判定
  let aiStatus = {
    code: 'none',
    label: 'NPU非搭載（クラウドAI可）',
    short: 'NPU非搭載',
    npuTops: cpu.npuTops || 0,
    copilotPlusEligible: false
  };
  if (isApple) {
    aiStatus = {
      code: 'apple_intelligence',
      label: `Apple Intelligence（NE ${cpu.npuTops} TOPS級）`,
      short: `Apple AI (${cpu.npuTops} TOPS)`,
      npuTops: cpu.npuTops || 0,
      copilotPlusEligible: false
    };
  } else if (cpu.aiTier === 'copilot_plus' && ram >= 16 && ssd >= 256) {
    aiStatus = {
      code: 'copilot_plus',
      label: `Copilot+ PC対応（NPU ${cpu.npuTops} TOPS）`,
      short: `Copilot+ PC (${cpu.npuTops} TOPS)`,
      npuTops: cpu.npuTops || 0,
      copilotPlusEligible: true
    };
  } else if (cpu.aiTier === 'copilot_plus' && ram < 16) {
    aiStatus = {
      code: 'ram_short',
      label: `NPU ${cpu.npuTops} TOPS（RAM 16GB未満で要件外）`,
      short: `NPU ${cpu.npuTops} TOPS (RAM不足)`,
      npuTops: cpu.npuTops || 0,
      copilotPlusEligible: false
    };
    alerts.push('Copilot+ PC要件注意：CPUのNPUは40 TOPS以上ですが、RAM 16GB未満のためCopilot+ PC公式要件を満たしません。');
  } else if (cpu.npuTops > 0 && cpu.npuTops < 40) {
    aiStatus = {
      code: 'sub40',
      label: `NPU ${cpu.npuTops} TOPS（Copilot+ PC対象外）`,
      short: `NPU ${cpu.npuTops} TOPS (対象外)`,
      npuTops: cpu.npuTops || 0,
      copilotPlusEligible: false
    };
    alerts.push(`NPU ${cpu.npuTops} TOPS内蔵ですが40 TOPS未満のため「Copilot+ PC」対象外です（ChatGPT等のクラウドAIは利用可能）。`);
  }

  // おすすめ層判定
  let fitSummary = 'ネット・書類作成・日常の幅広い用途にバランス良くおすすめ';
  if (gpu.id !== 'integrated') {
    fitSummary = '専用GPU（RTX）搭載で3Dゲーム・配信・本格4K動画編集に最適';
  } else if (cpuScore >= 4.5 && ram >= 24) {
    fitSummary = '動画編集・RAW現像・プログラミングなど高負荷作業を快適にこなせる上位構成';
  } else if (weight <= 1.25 && ram >= 16 && cpuScore >= 3.5) {
    fitSummary = '毎日持ち歩く大学生・営業職にぴったりな軽量×快適モバイル構成';
  } else if (ram <= 8 || cpu.tier === 'Entry') {
    fitSummary = '予算最優先のネット閲覧・動画視聴・サブ機向け（長期メイン機にはRAM16GB以上を推奨）';
  } else if (screenSize >= 15.0) {
    fitSummary = '自宅メインで大画面の書類作成・動画視聴・テレワークを快適に行いたい方向け';
  }

  return {
    ...item,
    cpu,
    gpu,
    ram,
    ssd,
    screenSize,
    weight,
    price,
    scores,
    totalScore,
    aiStatus,
    alerts,
    fitSummary
  };
}

export function compareLaptopPops(items) {
  const evaluated = items.map(evaluateLaptopPopItem);
  if (evaluated.length === 0) {
    return { items: [], bestMetrics: {} };
  }
  const bestMetrics = {
    maxCpuMulti: Math.max(...evaluated.map((x) => x.cpu.gbMulti)),
    maxRam: Math.max(...evaluated.map((x) => x.ram)),
    maxSsd: Math.max(...evaluated.map((x) => x.ssd)),
    maxNpuTops: Math.max(...evaluated.map((x) => x.cpu.npuTops || 0)),
    minWeight: Math.min(...evaluated.map((x) => x.weight)),
    minPrice: Math.min(...evaluated.map((x) => x.price)),
    maxTotal: Math.max(...evaluated.map((x) => x.totalScore))
  };
  return { items: evaluated, bestMetrics };
}

export function buildLaptopProposalMemo(diagnosis, input) {
  if (!diagnosis) return '';
  const lines = [
    '【ノートPC ご提案・学習メモ（Computer Navigator）】',
    `■ 想定用途：${diagnosis.title}`,
    `■ 4〜5年快適・推奨スペック：`,
    `  ・CPU：${diagnosis.recommendedSpec.cpu}`,
    `  ・メモリ（RAM）：${diagnosis.recommendedSpec.ram}`,
    `  ・ストレージ（SSD）：${diagnosis.recommendedSpec.ssd}`,
    `  ・グラフィック：${diagnosis.recommendedSpec.gpu}`,
    `  ・NPU / AI PC：${diagnosis.recommendedSpec.npu}`,
    `  ・画面＆重量目安：${diagnosis.recommendedSpec.screenAndWeight}`,
    `  ・ご予算帯目安：${diagnosis.recommendedSpec.priceBand}`,
    `■ Office案内：${diagnosis.officeAdvice.title}（${diagnosis.officeAdvice.text}）`,
    `■ OSアドバイス：${diagnosis.osAdvice}`,
    `■ NPU / Copilot+ PC案内：${diagnosis.npuAdvice.title}（${diagnosis.npuAdvice.text}）`,
    `■ おすすめ候補メーカー：${diagnosis.recommendedMakers.map((m) => m.maker).join(' / ')}`,
    `■ 接客フレーズ：${diagnosis.salesTalk}`
  ];
  if (diagnosis.warnings.length > 0) {
    lines.push('■ 店頭確認・注意点：');
    diagnosis.warnings.forEach((w) => lines.push(`  ・${w}`));
  }
  if (input?.officeNeed === 'free_license') {
    lines.push('※大学/職場の無料Microsoft 365配布があるためOfficeなしモデルを優先案内');
  }
  return lines.join('\n');
}
