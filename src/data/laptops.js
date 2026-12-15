// 2026年12月時点 店頭ノートPC販売・学習用マスターデータ（主要CPU 32種・GPU 3区分・11メーカー図鑑・接客ガイド）

export const LAPTOP_CPUS = [
  // ===== Apple Silicon (6種) =====
  {
    id: 'apple_m5_max',
    vendor: 'Apple',
    name: 'Apple M5 Max',
    shortName: 'M5 Max',
    tier: 'Creator',
    arch: 'Apple Silicon',
    suffixNote: 'MacBook Pro最上位・プロ動画/3D/ローカルAI',
    gbSingle: 4120,
    gbMulti: 34900,
    passmark: 52000,
    igpuScore: 98,
    batteryScore: 4.2,
    npuTops: 52,
    aiTier: 'apple_intelligence',
    aiBadge: 'Apple Intelligence (NE 52 TOPS級)',
    summary: 'MacBook Pro 14/16インチ最上位チップ（2026年11月の有機EL刷新モデルにも搭載）。8K動画編集・3Dレンダリング・大規模ローカルLLMまで無敵の処理力。',
    caution: '50万円〜の完全プロ向け価格帯。一般用途や学生にはオーバースペックなためAir/M6/Neoを比較案内。'
  },
  {
    id: 'apple_m6',
    vendor: 'Apple',
    name: 'Apple M6 (2026年11月発売)',
    shortName: 'M6',
    tier: 'Creator',
    arch: 'Apple Silicon',
    suffixNote: '最新2nm・12コア・Wi-Fi 7対応',
    gbSingle: 4350,
    gbMulti: 21500,
    passmark: 34500,
    igpuScore: 76,
    batteryScore: 5.0,
    npuTops: 50,
    aiTier: 'apple_intelligence',
    aiBadge: 'Apple Intelligence (NE 50 TOPS級)',
    summary: '2026年11月発売の最新14インチMacBook Pro標準モデル搭載チップ。2nm世代の圧倒的なシングル性能と電池持ち、Wi-Fi 7対応が魅力。',
    caution: 'Windows専用ソフト・PCゲーム非対応。14インチPro上位構成のため予算重視ならAir(M5)やNeo(A18 Pro)と比較。'
  },
  {
    id: 'apple_m5_pro',
    vendor: 'Apple',
    name: 'Apple M5 Pro',
    shortName: 'M5 Pro',
    tier: 'Creator',
    arch: 'Apple Silicon',
    suffixNote: 'プロ向け高性能・静音＆省電力',
    gbSingle: 4050,
    gbMulti: 24800,
    passmark: 39500,
    igpuScore: 86,
    batteryScore: 4.5,
    npuTops: 48,
    aiTier: 'apple_intelligence',
    aiBadge: 'Apple Intelligence (NE 48 TOPS級)',
    summary: '4Kマルチカム動画編集・3D制作・ローカルLLM/AIまでバッテリー駆動のまま爆速でこなすMacBook Pro向け上位チップ。',
    caution: 'Windows専用ソフト・PCゲーム非対応、およびWindowsの「Copilot+ PC」とは別陣営（Apple Intelligence対応）である点に注意。'
  },
  {
    id: 'apple_m5',
    vendor: 'Apple',
    name: 'Apple M5',
    shortName: 'M5',
    tier: 'High',
    arch: 'Apple Silicon',
    suffixNote: 'MacBook Air主力・ファンレス静音',
    gbSingle: 3950,
    gbMulti: 15800,
    passmark: 27800,
    igpuScore: 62,
    batteryScore: 5.0,
    npuTops: 45,
    aiTier: 'apple_intelligence',
    aiBadge: 'Apple Intelligence (NE 45 TOPS級)',
    summary: 'MacBook Air（13/15型・16GB標準）の最新主力。シングル性能が極めて高く、普段使い・大学学習・フルHD〜4K動画編集・オンデバイスAIまで無音で動作。',
    caution: '大学や職場のWindows指定ソフト（Access/マクロ/専用CAD等）がないか事前確認が必須。'
  },
  {
    id: 'apple_m4',
    vendor: 'Apple',
    name: 'Apple M4',
    shortName: 'M4',
    tier: 'High',
    arch: 'Apple Silicon',
    suffixNote: '1世代前高コスパMac・16GB標準',
    gbSingle: 3750,
    gbMulti: 14600,
    passmark: 25200,
    igpuScore: 55,
    batteryScore: 5.0,
    npuTops: 38,
    aiTier: 'apple_intelligence',
    aiBadge: 'Apple Intelligence (NE 38 TOPS)',
    summary: '1世代前でも一般的なWindowsモバイル機を上回る体感速度と電池持ち。16GB標準＆Apple Intelligence対応で併売・整備済モデルのコスパ優秀。',
    caution: '基本はWindows不要・iPhone連携重視のお客様向け。'
  },
  {
    id: 'apple_a18_pro',
    vendor: 'Apple',
    name: 'Apple A18 Pro (MacBook Neo)',
    shortName: 'A18 Pro (Neo)',
    tier: 'Middle',
    arch: 'Apple Silicon',
    suffixNote: 'MacBook Neo専用・ファンレス入門',
    gbSingle: 3450,
    gbMulti: 8600,
    passmark: 16500,
    igpuScore: 28,
    batteryScore: 4.8,
    npuTops: 35,
    aiTier: 'apple_intelligence',
    aiBadge: 'Apple Intelligence (NE 35 TOPS)',
    summary: '119,800円〜の入門機「MacBook Neo（13型・1.23kg）」に搭載された6コアCPU・5コアGPUチップ。シングル性能が非常に高く、ネット・書類作成・オンライン授業・動画視聴まで無音で軽快に動作。',
    caution: '【MacBook Neo確認必須】メモリ8GB固定（増設不可）・Touch IDは512GB(137,800円)のみ・キーボードバックライト非搭載・外部画面1台まで。多重作業や本格動画編集はMacBook Air（M5・16GB）以上を案内。'
  },

  // ===== Intel (12種) =====
  {
    id: 'intel_ultra9_h',
    vendor: 'Intel',
    name: 'Intel Core Ultra 9 (Series 3: 388H / 385H)',
    shortName: 'Core Ultra 9 (300H)',
    tier: 'Creator',
    arch: 'x86',
    suffixNote: 'Series 3・最上位H系・Copilot+ PC',
    gbSingle: 3050,
    gbMulti: 18500,
    passmark: 36500,
    igpuScore: 64,
    batteryScore: 3.5,
    npuTops: 50,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 50 TOPS)',
    summary: 'Intel 18A世代（Panther Lake）最上位のH系モデル。動画書き出し・RAW大量現像・RTXと組み合わせた3Dゲームや配信まで余裕の処理力。',
    caution: '【型番注意】前世代285H（Series 2）はNPU単体13 TOPSのためCopilot+ PC対象外。高負荷時は発熱・ファン音が大きめ。'
  },
  {
    id: 'intel_ultra7_h',
    vendor: 'Intel',
    name: 'Intel Core Ultra 7 (Series 3: 358H / 356H / 355H)',
    shortName: 'Core Ultra 7 (300H)',
    tier: 'High',
    arch: 'x86',
    suffixNote: 'Series 3・万能ハイパワー・Copilot+ PC',
    gbSingle: 2880,
    gbMulti: 16800,
    passmark: 33000,
    igpuScore: 60,
    batteryScore: 4.0,
    npuTops: 50,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 50 TOPS)',
    summary: '2026年発売のIntel 18A（Panther Lake）主力クラス。従来のH系より省電力性が大幅改善し、NPU 50 TOPSでCopilot+ PCにも完全対応。',
    caution: '20万円前後の上位モデル中心。前世代の255H（Series 2・NPU 13 TOPS）とはCopilot+ PC対応可否が異なるため3桁型番の先頭「3」を確認。'
  },
  {
    id: 'intel_ultra7_200h',
    vendor: 'Intel',
    name: 'Intel Core Ultra 7 (255H / 255U / 155H)',
    shortName: 'Core Ultra 7 (200/100)',
    tier: 'High',
    arch: 'x86',
    suffixNote: 'Series 2/1・高性能だがNPU 11〜13 TOPS',
    gbSingle: 2750,
    gbMulti: 14600,
    passmark: 27200,
    igpuScore: 52,
    batteryScore: 3.6,
    npuTops: 13,
    aiTier: 'npu_sub40',
    aiBadge: 'NPU 13 TOPS（Copilot+対象外）',
    summary: '量販店の15〜20万円台に非常に多く並ぶCore Ultra 7主力。Office多重起動・写真編集・開発まで非常に快適でコスパも良好。',
    caution: '【Copilot+ PCの罠】Core Ultra 7表記＆NPU内蔵ですが、200H/200U（13 TOPS）や100番台（11 TOPS）は40 TOPS未満のためCopilot+ PC対象外！Copilot+ PC希望なら「300番台」か「200V系」を案内。'
  },
  {
    id: 'intel_ultra7_v',
    vendor: 'Intel',
    name: 'Intel Core Ultra 7 (258V / 256V)',
    shortName: 'Core Ultra 7 V',
    tier: 'High',
    arch: 'x86',
    suffixNote: 'V系＝超省電力・Copilot+ PC',
    gbSingle: 2780,
    gbMulti: 11200,
    passmark: 21500,
    igpuScore: 56,
    batteryScore: 5.0,
    npuTops: 47,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 47 TOPS)',
    summary: '薄型モバイル特化の「V」シリーズ（メモリ内蔵設計）。x86の高いソフト互換性を保ちつつ、NPU 47 TOPSとMacBook Air並みの長時間バッテリーを実現。',
    caution: 'メモリがチップ一体型（16GBまたは32GB固定）で後から増設不可。購入時に容量を確定する必要あり。'
  },
  {
    id: 'intel_ultra5_300',
    vendor: 'Intel',
    name: 'Intel Core Ultra 5 (Series 3: 336H / 335 / 325)',
    shortName: 'Core Ultra 5 (300)',
    tier: 'Middle',
    arch: 'x86',
    suffixNote: '2026最新Series 3・Copilot+ PC主力',
    gbSingle: 2680,
    gbMulti: 12800,
    passmark: 24800,
    igpuScore: 50,
    batteryScore: 4.6,
    npuTops: 50,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 47〜50 TOPS)',
    summary: '2026年発売のIntel 18A（Panther Lake）ミドル主力。Lenovo ThinkBook/Yoga・HP OmniBook・Let\'s note等で採用され、NPU 47〜50 TOPSでCopilot+ PC完全対応＆電池持ちも大幅に向上。',
    caution: '200H/200Uや100番台のCore Ultra 5（NPU 11〜13 TOPS・Copilot+対象外）と別世代。型番先頭「3」（325/335/336H）を確認しましょう。'
  },
  {
    id: 'intel_ultra5_h',
    vendor: 'Intel',
    name: 'Intel Core Ultra 5 (225H / 225U / 125H)',
    shortName: 'Core Ultra 5 (200/100)',
    tier: 'Middle',
    arch: 'x86',
    suffixNote: '量販店ミドル主力・NPU 11〜13 TOPS',
    gbSingle: 2550,
    gbMulti: 12600,
    passmark: 23800,
    igpuScore: 46,
    batteryScore: 4.0,
    npuTops: 13,
    aiTier: 'npu_sub40',
    aiBadge: 'NPU 13 TOPS（Copilot+対象外）',
    summary: '10〜15万円台のWindows王道クラス。大学レポート・Zoom会議・大量のExcel・軽い写真編集まで4〜5年安心して使える。',
    caution: '【Copilot+ PCの罠】Core Ultra表記＆NPU内蔵ですが、200H/200U系（13 TOPS）・125H（11 TOPS）は40 TOPS未満のためCopilot+ PC対象外。Copilot+ PC希望なら「300番台」「200V系」「Ryzen AI 400/300系」「Snapdragon X/X2」を案内。'
  },
  {
    id: 'intel_ultra5_v',
    vendor: 'Intel',
    name: 'Intel Core Ultra 5 (226V / 228V)',
    shortName: 'Core Ultra 5 V',
    tier: 'Middle',
    arch: 'x86',
    suffixNote: 'V系＝省電力モバイル・Copilot+ PC',
    gbSingle: 2520,
    gbMulti: 10200,
    passmark: 19600,
    igpuScore: 48,
    batteryScore: 5.0,
    npuTops: 40,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 40 TOPS)',
    summary: '電池持ちと軽さを重視する大学生・営業職に最適な省電力Copilot+ PC向けCPU。NPU 40 TOPS＋16GB/32GB構成が中心。',
    caution: 'マルチコア性能はH系やSeries 3より控えめ。動画書き出し重視ならH系やRyzen AI 7を比較案内。'
  },
  {
    id: 'intel_core7_hx',
    vendor: 'Intel',
    name: 'Intel Core i7 / Core 7 (H / HX系: 14700HX / 13700H / 240H)',
    shortName: 'Core i7 / 7 (H/HX)',
    tier: 'Creator',
    arch: 'x86',
    suffixNote: 'ゲーム・動画編集向け高出力（RTX定番）',
    gbSingle: 2780,
    gbMulti: 16200,
    passmark: 35500,
    igpuScore: 26,
    batteryScore: 2.2,
    npuTops: 0,
    aiTier: 'none',
    aiBadge: 'NPU非搭載（RTX併用が基本）',
    summary: 'GeForce RTX搭載ゲーミングノートやDAIV/G-Tune・Lenovo LOQ・ASUS TUF等の15〜22万円台を支える王道ハイパワーCPU。重いマルチ処理に極めて強い。',
    caution: '消費電力・発熱が大きくACアダプタ駆動が前提。NPU非搭載（生成AIやゲームは搭載RTXのGPU側で処理）。'
  },
  {
    id: 'intel_core7_u',
    vendor: 'Intel',
    name: 'Intel Core 7 150U / Core i7 (第13〜14世代 U: 1355U等)',
    shortName: 'Core 7 / i7 (U)',
    tier: 'Middle',
    arch: 'x86',
    suffixNote: 'U系＝量販店定番（FMV/NEC/Dell多数）',
    gbSingle: 2580,
    gbMulti: 9400,
    passmark: 15200,
    igpuScore: 28,
    batteryScore: 4.0,
    npuTops: 0,
    aiTier: 'none',
    aiBadge: 'NPU非搭載（クラウドAI可）',
    summary: 'FMV・NEC・Dell・Dynabookの14〜18万円台に非常に多い10コア省電力Core 7 / Core i7。シングル性能が高くWeb・Office・書類作成が軽快。',
    caution: '【接客超重要】名前は「Core i7 / Core 7」ですがU系10コア＆NPU非搭載のため、マルチ性能では最新「Core Ultra 5 (225H)」や「Ryzen 7 (8845HS)」より控えめ。数字の「7」だけで即決せず比較案内しましょう。'
  },
  {
    id: 'intel_core5_u',
    vendor: 'Intel',
    name: 'Intel Core 5 120U / Core i5 (第13〜14世代 U)',
    shortName: 'Core 5 / i5 (U)',
    tier: 'Middle',
    arch: 'x86',
    suffixNote: 'U系＝定番コスパ・事務/学習向け',
    gbSingle: 2350,
    gbMulti: 8600,
    passmark: 14200,
    igpuScore: 26,
    batteryScore: 4.0,
    npuTops: 0,
    aiTier: 'none',
    aiBadge: 'NPU非搭載（クラウドAI可）',
    summary: '8〜12万円台の量販店定番。Web閲覧・Office・オンライン授業・テレワークには十分な実用性能（ChatGPT等のクラウドAIも問題なく利用可能）。',
    caution: '【接客注意】NPU非搭載のためCopilot+ PC機能は非対応。また「Core i5」は第11〜12世代の旧型在庫が混ざる場合があるため世代番号とRAM 16GB有無を必ず確認。'
  },
  {
    id: 'intel_core3_u',
    vendor: 'Intel',
    name: 'Intel Core 3 100U / Core i3 (U系)',
    shortName: 'Core 3 / i3 (U)',
    tier: 'Entry',
    arch: 'x86',
    suffixNote: 'ライト用途・低予算向け',
    gbSingle: 2050,
    gbMulti: 6600,
    passmark: 12200,
    igpuScore: 20,
    batteryScore: 4.0,
    npuTops: 0,
    aiTier: 'none',
    aiBadge: 'NPU非搭載',
    summary: 'ネット検索・動画視聴・年賀状・軽いWord/Excel中心なら問題なく動くエントリー上位クラス。',
    caution: 'Zoomしながら複数資料を開く等のマルチタスクはやや余裕が少ない。4年以上使うならCore 5 / Ryzen 5以上が安心。'
  },
  {
    id: 'intel_n150',
    vendor: 'Intel',
    name: 'Intel N150 / N100 (エントリー)',
    shortName: 'Intel N150 / N100',
    tier: 'Entry',
    arch: 'x86',
    suffixNote: '超低価格帯・ネット/動画専用目安',
    gbSingle: 1220,
    gbMulti: 3150,
    passmark: 5800,
    igpuScore: 10,
    batteryScore: 4.0,
    npuTops: 0,
    aiTier: 'none',
    aiBadge: 'NPU非搭載',
    summary: '5〜7万円台の激安PCに多い4コア省電力CPU。ネット閲覧・YouTube・簡単な文書作成のサブ機向け。',
    caution: '【要注意】Windows更新中やZoom＋ブラウザ複数タブで動作が重くなりやすい。大学4年間用や仕事メインには非推奨。'
  },

  // ===== AMD (10種) =====
  {
    id: 'amd_ryzen_ai_max',
    vendor: 'AMD',
    name: 'AMD Ryzen AI Max+ 395 / AI Max 390',
    shortName: 'Ryzen AI Max+',
    tier: 'Creator',
    arch: 'x86',
    suffixNote: '2025〜2026最強内蔵GPU・16コア・ローカルAI特化',
    gbSingle: 3020,
    gbMulti: 22300,
    passmark: 47000,
    igpuScore: 86,
    batteryScore: 3.6,
    npuTops: 50,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 50 TOPS)',
    summary: '2025年発売（Strix Halo）。16コア32スレッド＋Radeon 8060S（ミドルRTX級の内蔵GPU）とユニファイドメモリ（最大128GB）を備え、ASUS ROG Flow Z13やHPワークステーションでローカルLLM・4K編集・3Dゲームを単体処理。',
    caution: '35〜50万円台のクリエイター／AI開発向けハイエンド機中心。一般事務・学生用途にはオーバースペックなためRyzen AI 5/7を比較案内。'
  },
  {
    id: 'amd_ryzen_ai9',
    vendor: 'AMD',
    name: 'AMD Ryzen AI 9 (HX 470 / 465 / HX 370 / 365)',
    shortName: 'Ryzen AI 9',
    tier: 'Creator',
    arch: 'x86',
    suffixNote: '2026 400/300系・マルチ最強クラス・NPU 50〜60 TOPS',
    gbSingle: 2960,
    gbMulti: 17100,
    passmark: 34800,
    igpuScore: 68,
    batteryScore: 4.0,
    npuTops: 55,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 50〜60 TOPS)',
    summary: '薄型筐体でも圧倒的なマルチコア性能・NPU 50〜60 TOPS・Radeon 890M/880Mの強力な内蔵GPUを備えたハイエンドAMD（2026年発売のRyzen AI 400番台含む）。動画編集や軽い3Dゲームも内蔵GPUでこなす。',
    caution: '高価格帯（18万円〜）中心。重い最新3Dゲームを最高画質で遊ぶなら専用RTX搭載機を案内。'
  },
  {
    id: 'amd_ryzen9_hs',
    vendor: 'AMD',
    name: 'AMD Ryzen 9 (8945HS / 7945HX / 270)',
    shortName: 'Ryzen 9 (HS/HX)',
    tier: 'Creator',
    arch: 'x86',
    suffixNote: 'ゲーム・クリエイター向け高性能AMD',
    gbSingle: 2680,
    gbMulti: 13300,
    passmark: 28200,
    igpuScore: 58,
    batteryScore: 3.5,
    npuTops: 16,
    aiTier: 'npu_sub40',
    aiBadge: 'NPU 16 TOPS（Copilot+対象外）',
    summary: 'ASUS ROG/TUF・Lenovo Legion・マウスDAIV等に採用される高性能Ryzen 9（新名称Ryzen 9 270含む）。RTXと組んだゲーム・動画編集で高コスパ。',
    caution: '【NPU注意】8945HS/270はNPU 16 TOPS（7945HXは非搭載）のためCopilot+ PC対象外。AI PC要件がある場合は「Ryzen AI 9」を確認。'
  },
  {
    id: 'amd_ryzen_ai7',
    vendor: 'AMD',
    name: 'AMD Ryzen AI 7 (450 / 445 / 350 / 360)',
    shortName: 'Ryzen AI 7',
    tier: 'High',
    arch: 'x86',
    suffixNote: '2026 400/300系・Copilot+ PC＆省電力',
    gbSingle: 2860,
    gbMulti: 14500,
    passmark: 28800,
    igpuScore: 54,
    batteryScore: 4.5,
    npuTops: 50,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 50 TOPS)',
    summary: '2026年発売のRyzen AI 400番台（450/445）および300番台（350/360）。同価格帯のIntel機よりマルチ性能とコスパで優位に立ちやすく、NPU 50 TOPSでCopilot+ PC完全対応＆電池持ちも優秀。',
    caution: '型番に「AI」が付かないRyzen 7（8845HS/260や7730U）とは別世代・別NPU性能なので、Copilot+ PC希望時は必ず「Ryzen AI 400/300番台」を確認。'
  },
  {
    id: 'amd_ryzen7_hs',
    vendor: 'AMD',
    name: 'AMD Ryzen 7 8845HS / 8840HS / 260',
    shortName: 'Ryzen 7 (884xHS / 260)',
    tier: 'High',
    arch: 'x86',
    suffixNote: '高性能HS系・Radeon 780M内蔵GPU強',
    gbSingle: 2580,
    gbMulti: 12600,
    passmark: 25500,
    igpuScore: 54,
    batteryScore: 4.0,
    npuTops: 16,
    aiTier: 'npu_sub40',
    aiBadge: 'NPU 16 TOPS（Copilot+対象外）',
    summary: '8コア16スレッド（Zen 4）＋強力な内蔵GPU「Radeon 780M」を搭載した高性能Ryzen 7（新名称Ryzen 7 260/250系含む）。写真・動画編集から軽い3Dゲームまで高コスパでこなす。',
    caution: '【NPU注意】NPU内蔵ですが16 TOPS（40 TOPS未満）のためCopilot+ PC対象外。AI PC要件がある場合は「Ryzen AI 7 (450/350)」を案内（ChatGPT等のクラウドAIは利用可）。'
  },
  {
    id: 'amd_ryzen_ai5',
    vendor: 'AMD',
    name: 'AMD Ryzen AI 5 (430 / 340)',
    shortName: 'Ryzen AI 5',
    tier: 'Middle',
    arch: 'x86',
    suffixNote: '2026 400/300系・10万円台Copilot+ PC',
    gbSingle: 2560,
    gbMulti: 11400,
    passmark: 22400,
    igpuScore: 44,
    batteryScore: 4.5,
    npuTops: 50,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 50 TOPS)',
    summary: 'Lenovo・HP・ASUS・マウスの10万円台モデルで大活躍する最新コスパ機（2026年発売の430含む）。手頃な価格帯ながらNPU 50 TOPSでCopilot+ PCに完全対応し電池持ちも優秀。',
    caution: '動画書き出しを頻繁に行う場合は上位のRyzen AI 7や専用RTX搭載機を比較案内。'
  },
  {
    id: 'amd_ryzen7_u',
    vendor: 'AMD',
    name: 'AMD Ryzen 7 7730U / 7735U',
    shortName: 'Ryzen 7 (773xU)',
    tier: 'Middle',
    arch: 'x86',
    suffixNote: '10〜13万円台の量販店定番・8コア',
    gbSingle: 2180,
    gbMulti: 9400,
    passmark: 19200,
    igpuScore: 30,
    batteryScore: 4.2,
    npuTops: 0,
    aiTier: 'none',
    aiBadge: 'NPU非搭載（クラウドAI可）',
    summary: 'Lenovo・HP・NEC・FMVの10〜13万円台に非常に多い8コア16スレッド省電力Ryzen 7。Web・Office・Zoom・事務作業まで快適にこなせる定番コスパクラス。',
    caution: '【接客注意】「Ryzen 7」表記でも7730Uは旧Zen 3設計＆NPU非搭載（7735UはZen 3+）。同じRyzen 7の8845HSやRyzen AI 7とは処理力・AI対応が大きく異なる点に注意！'
  },
  {
    id: 'amd_ryzen5_u',
    vendor: 'AMD',
    name: 'AMD Ryzen 5 7530U / 7535U',
    shortName: 'Ryzen 5 (753xU)',
    tier: 'Middle',
    arch: 'x86',
    suffixNote: '8〜11万円台の鉄板コスパ・6コア',
    gbSingle: 2080,
    gbMulti: 7600,
    passmark: 16200,
    igpuScore: 26,
    batteryScore: 4.0,
    npuTops: 0,
    aiTier: 'none',
    aiBadge: 'NPU非搭載（クラウドAI可）',
    summary: '予算10万円以内でRAM 16GB・SSD 512GBを狙う際の鉄板6コア12スレッドCPU。事務・学習・普段使いのコスパが非常に高い。',
    caution: '【型番の罠】似た型番の「Ryzen 5 7520U」は下位の4コア旧設計（Zen 2）で性能が半分近く落ちるため別物として区別すること！またNPU非搭載。'
  },
  {
    id: 'amd_ryzen5_7520u',
    vendor: 'AMD',
    name: 'AMD Ryzen 5 7520U (要注意・4コア旧設計)',
    shortName: 'Ryzen 5 7520U (要注意)',
    tier: 'Entry',
    arch: 'x86',
    suffixNote: '7〜9万円台・Zen2 4コア旧設計',
    gbSingle: 1420,
    gbMulti: 4480,
    passmark: 8900,
    igpuScore: 14,
    batteryScore: 4.2,
    npuTops: 0,
    aiTier: 'none',
    aiBadge: 'NPU非搭載',
    summary: '7〜9万円台の低価格モデルに多い省電力4コアCPU。名前は「Ryzen 5」だが世代の古いZen 2設計のため実力はRyzen 3クラス相当。',
    caution: '【売場最大の型番トラップ】同じRyzen 5でも7530U/7535Uの半分近いマルチ性能。ネット・動画中心なら動くが、大学4年間用や仕事メインには7530U以上を案内しましょう。'
  },
  {
    id: 'amd_ryzen3_u',
    vendor: 'AMD',
    name: 'AMD Ryzen 3 7320U (エントリー)',
    shortName: 'Ryzen 3 7320U',
    tier: 'Entry',
    arch: 'x86',
    suffixNote: '低予算・ライト作業向け',
    gbSingle: 1350,
    gbMulti: 4100,
    passmark: 8200,
    igpuScore: 13,
    batteryScore: 4.0,
    npuTops: 0,
    aiTier: 'none',
    aiBadge: 'NPU非搭載',
    summary: 'Intel N100よりは余裕があるが、基本はネット・動画・軽い書類作成向けの低予算モデル。',
    caution: '4年間の大学利用やテレワークのメイン機には、予算を少し足してRyzen 5 (753xU) / Core 5以上を推奨。'
  },

  // ===== Qualcomm Snapdragon (Arm Windows 4種) =====
  {
    id: 'snapdragon_x2_elite',
    vendor: 'Qualcomm',
    name: 'Snapdragon X2 Elite / X2 Elite Extreme (Arm版Windows)',
    shortName: 'Snapdragon X2 Elite',
    tier: 'Creator',
    arch: 'Arm (Windows)',
    suffixNote: '2026年第2世代最上位・NPU 80 TOPS',
    gbSingle: 3550,
    gbMulti: 22500,
    passmark: 38000,
    igpuScore: 68,
    batteryScore: 5.0,
    npuTops: 80,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 80 TOPS)',
    summary: '2026年発売のSurface Laptop（第8世代）やASUS Zenbook SORA 14/16等に搭載された第2世代Arm最上位。NPU 80 TOPSの圧倒的AI性能とApple M4/M5に迫る処理力・丸1日超の電池持ちを実現。',
    caution: '【Arm版Windows注意】性能・電池持ちはトップ級ですが、古いプリンタ・業務専用ソフト・一部PCゲームの互換性確認は引き続き必須。'
  },
  {
    id: 'snapdragon_x2_plus',
    vendor: 'Qualcomm',
    name: 'Snapdragon X2 Plus (Arm版Windows)',
    shortName: 'Snapdragon X2 Plus',
    tier: 'High',
    arch: 'Arm (Windows)',
    suffixNote: '2026年第2世代主力・NPU 80 TOPS',
    gbSingle: 3150,
    gbMulti: 15200,
    passmark: 26500,
    igpuScore: 48,
    batteryScore: 5.0,
    npuTops: 80,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 80 TOPS)',
    summary: '2026年夏以降の第2世代Copilot+ PC主力（10コア・NPU 80 TOPS）。初代X Eliteを超える処理力と超長時間バッテリー・静音性を両立。',
    caution: '【Arm版Windows注意】理工系の特殊ソフト、古いプリンタ・スキャナ、PCゲーム用途にはIntel / AMD（x86）機を案内すること。'
  },
  {
    id: 'snapdragon_x_elite',
    vendor: 'Qualcomm',
    name: 'Snapdragon X Elite (第1世代 Arm版Windows)',
    shortName: 'Snapdragon X Elite',
    tier: 'High',
    arch: 'Arm (Windows)',
    suffixNote: '超長時間駆動・第1世代Copilot+ PC',
    gbSingle: 2820,
    gbMulti: 14600,
    passmark: 24500,
    igpuScore: 40,
    batteryScore: 5.0,
    npuTops: 45,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 45 TOPS)',
    summary: 'Surface Laptop 7 / Pro 11 等の第1世代Copilot+ PC上位。NPU 45 TOPSに加え、スリープ復帰の速さと丸1日余裕のバッテリー持続、静音性が魅力。',
    caution: '【Arm版Windows注意】一部プリンタドライバ・古い会計/業務ソフト・アンチチート付きPCゲームが非対応の場合あり。用途確認必須！'
  },
  {
    id: 'snapdragon_x_plus',
    vendor: 'Qualcomm',
    name: 'Snapdragon X Plus / X (第1世代 Arm版Windows)',
    shortName: 'Snapdragon X Plus/X',
    tier: 'Middle',
    arch: 'Arm (Windows)',
    suffixNote: '10万円台コスパ・第1世代Copilot+ PC',
    gbSingle: 2450,
    gbMulti: 11800,
    passmark: 20200,
    igpuScore: 32,
    batteryScore: 5.0,
    npuTops: 45,
    aiTier: 'copilot_plus',
    aiBadge: 'Copilot+ PC対応 (NPU 45 TOPS)',
    summary: '10万円台前半から買える超省電力Copilot+ PC向け。NPU 45 TOPSを全グレードで搭載し、Web・Office・Zoom・動画視聴の軽快さと電池持ちが際立つ。',
    caution: '【Arm版Windows注意】理工系の特殊ソフト、古いプリンタ・スキャナ、PCゲーム用途にはIntel / AMD（x86）機を案内すること。'
  }
];

export const LAPTOP_GPUS = [
  {
    id: 'integrated',
    label: '内蔵GPU（専用GPUなし）',
    short: '内蔵GPU',
    scoreBonus: 0,
    note: 'ネット・Office・Zoom・写真補正・軽いフルHD動画編集まで対応。軽さと電池持ちに優れる。'
  },
  {
    id: 'rtx_entry',
    label: 'GeForce RTX 4050 / 5050 Laptop',
    short: 'RTX 4050/5050',
    scoreBonus: 30,
    note: 'フルHDの3Dゲーム・4K動画編集の書き出し高速化・AI画像生成の入門に好適。'
  },
  {
    id: 'rtx_mid',
    label: 'GeForce RTX 4060 / 5060 / 5070 Laptop',
    short: 'RTX 4060/5060+',
    scoreBonus: 50,
    note: '最新3Dゲームの高画質プレイ・ゲーム配信・本格的な4K動画編集・3DCG制作まで余裕。'
  }
];

export const LAPTOP_MAKERS = [
  {
    id: 'lenovo',
    maker: 'Lenovo（レノボ）',
    company: 'Lenovo（レノボ）',
    os: 'Windows',
    badge: '世界シェアNo.1・圧倒的コスパ',
    color: 'rose',
    series: 'IdeaPad / Yoga / ThinkPad / LOQ・Legion',
    priceBand: '7万円〜25万円',
    tags: ['cost', 'business', 'game', 'student', 'oled'],
    summary: '世界トップシェアの総合PCメーカー。コスパ最強の「IdeaPad」、高品質2in1/薄型の「Yoga」、打鍵感と堅牢性のビジネス定番「ThinkPad」、高コスパゲーミング「LOQ / Legion」まで死角なし。',
    pros: [
      '同価格帯の国内メーカー機より1〜2ランク上のCPU・RAM構成が選べる圧倒的コスパ',
      'ThinkPadの打ちやすいキーボード＆トラックポイント、YogaのOLED液晶など上位機の完成度が高い',
      '10万円前後の学生・普段使い向けからRTXゲーミングまで店頭選択肢が豊富'
    ],
    cons: [
      '同じIdeaPadでも型番により画面品質（色域・視野角）や端子仕様に差があるためPOP詳細確認が必須',
      '国内メーカー系ほど初心者向けプリインストール案内・手厚い電話サポート重視ではない'
    ],
    recommendFor: '予算内で最大限のスペック・コスパを求める学生や社会人、打ちやすさ重視のビジネス層（ThinkPad）'
  },
  {
    id: 'fujitsu',
    maker: '富士通（FMV）',
    company: '富士通クライアントコンピューティング（FCCL）',
    os: 'Windows',
    badge: '世界最軽量クラスUH・安心の国内設計',
    color: 'red',
    series: 'FMV Note U / LIFEBOOK UH / Note A・W',
    priceBand: '13万円〜25万円',
    tags: ['light', 'student', 'support', 'ports', 'business'],
    summary: '600g〜800g台の世界最軽量クラスモバイル（UH系）が象徴的。軽さだけでなく、打ちやすい深いキーストローク、有線LAN・HDMI等の豊富な端子、分かりやすい日本語サポートで大学生・シニア層から絶大な信頼。',
    pros: [
      '約680g〜890g級の圧倒的な軽さで、毎日通学・通勤カバンに入れても負担にならない',
      '超軽量なのにUSB-A・HDMI・有線LANなど変換アダプタ不要のフル端子を備えたモデルが多い',
      '初心者にも優しい日本語マニュアル・サポート体制と、打ち心地にこだわったキーボード'
    ],
    cons: [
      '超軽量設計＆手厚いサポートのぶん、同スペックの海外メーカーより3〜6万円ほど価格が高い',
      'ゲーミングや重量級3DCG用途向けではない'
    ],
    recommendFor: '毎日持ち歩く大学生・営業職（「とにかく軽いWindows」最優先）、安心の国内サポートを重視する方'
  },
  {
    id: 'nec',
    maker: 'NEC（LAVIE）',
    company: 'NECパーソナルコンピュータ',
    os: 'Windows',
    badge: '国内定番・初心者＆家族の安心設計',
    color: 'blue',
    series: 'LAVIE SOL / LAVIE NEXTREME / LAVIE N15・N16',
    priceBand: '12万円〜23万円',
    tags: ['support', 'student', 'business', 'bigscreen'],
    summary: '日本の家電量販店で指名買いが非常に多い王道ブランド。大学生向けのスタイリッシュな「LAVIE SOL」、軽量ビジネス「NEXTREME」、大画面テンキー＆光学ドライブ搭載も選べる「N15/N16」など幅広い層に対応。',
    pros: [
      '初期設定ガイドや無料電話サポートなど、パソコン初心者・シニアでも迷いにくい手厚い安心感',
      '15.6〜16型の据え置きモデルではテンキーやDVDドライブ搭載機など国内ニーズをしっかり網羅',
      '大学生向け「LAVIE SOL」はスマホ感覚のデザインと長時間バッテリーで若年層にも好評'
    ],
    cons: [
      '同スペックのLenovo / HP / Dell比で価格帯は高め',
      '初期導入アプリが多めなモデルもあるため、シンプルな環境を好む中上級者には好みが分かれる'
    ],
    recommendFor: '初めてのパソコン購入・ご両親やシニア世代への提案、店舗＋電話サポートの安心感を重視する方'
  },
  {
    id: 'dell',
    maker: 'Dell（デル）',
    company: 'Dell Technologies（デル）',
    os: 'Windows',
    badge: '実直な作り・高コスパ＆法人実績',
    color: 'sky',
    series: 'Dell / Dell Plus / Dell Premium (旧XPS) / Alienware',
    priceBand: '8万円〜28万円',
    tags: ['cost', 'business', 'game', 'durability'],
    summary: '法人・個人ともに世界シェア上位の実用主義ブランド。2025〜2026年にかけて旧Inspiron/XPSから「Dell / Dell Plus / Dell Premium / Dell Pro」へシリーズ名を刷新。シンプルで堅実な設計とコスパが魅力。',
    pros: [
      '余計なソフトが少なくシンプルで、価格に対するCPU・RAM・SSDのバランスが優秀',
      'アルミ筐体や堅牢なヒンジなど実用面の耐久性が高く、テレワーク・仕事用として信頼性が高い',
      'ゲーミングの「Alienware」やクリエイター向け上位機まで幅広いラインナップ'
    ],
    cons: [
      '旧名称（Inspiron / XPS）と新名称（Dell / Plus / Premium）が売場で混在しており、位置付けの確認が必要',
      '軽量モバイル最軽量帯（1kg未満）の選択肢は国内メーカーほど多くない'
    ],
    recommendFor: 'シンプルで無駄のないWindows PCをコスパ良く買いたい社会人・学生、テレワーク用途'
  },
  {
    id: 'dynabook',
    maker: 'Dynabook',
    company: 'Dynabook（旧東芝・現シャープ傘下）',
    os: 'Windows',
    badge: '高耐久・軽量・セルフ交換バッテリー',
    color: 'indigo',
    series: 'dynabook G / X / R / C・Tシリーズ',
    priceBand: '12万円〜24万円',
    tags: ['durability', 'light', 'student', 'ports', 'support'],
    summary: '旧東芝時代からのノートPC設計ノウハウを受け継ぐ実力派。厳しい落下・加圧試験（MIL規格等）をクリアした頑丈さと軽さを両立し、自分で電池交換できる「セルフ交換バッテリー」採用モデルなど大学推奨PCの常連。',
    pros: [
      '800g〜1kg台の軽さと、満員電車や通学カバンでの圧迫にも強い高い堅牢性を両立',
      'ユーザー自身でバッテリー交換できるモデル（Xシリーズ等）があり、4〜5年長期利用の安心感が抜群',
      '有線LAN・HDMIなどビジネス/大学発表で困らない実用的なポート構成'
    ],
    cons: [
      'デザインは実直・ビジネス寄りで、華やかさ重視の層にはSurfaceやMacBookに譲る面がある',
      'コスパ最優先の激安帯（7〜8万円台）は少ない'
    ],
    recommendFor: '4年間の大学通学で壊れにくさ・軽さ・長寿命を重視する学生、長期利用したいビジネスユーザー'
  },
  {
    id: 'microsoft',
    maker: 'Microsoft（Surface）',
    company: 'Microsoft（マイクロソフト）',
    os: 'Windows',
    badge: 'Windows純正・3:2高精細画面＆高級感',
    color: 'cyan',
    series: 'Surface Laptop / Surface Pro',
    priceBand: '15万円〜30万円',
    tags: ['design', 'student', 'light', 'battery'],
    summary: 'Windows開発元が手がける純正プレミアムシリーズ。縦に広い3:2アスペクト比の高精細タッチディスプレイと洗練されたアルミ筐体で、大学生・クリエイティブ系・デザイン重視層に絶大な人気。',
    pros: [
      '3:2比率ディスプレイはWord・Excel・Web閲覧の縦方向表示量が多く、13〜14型でも作業効率が高い',
      '洗練された質感・スピーカー音質・タッチ/ペン操作の完成度が高く所有満足度が非常に高い',
      'Copilot+ PC（Snapdragon X版）はスリープ復帰が瞬時でバッテリー持ちもトップクラス'
    ],
    cons: [
      '【接客重要】Surface Proはキーボード（タイプカバー）＆ペンが別売り（＋3〜5万円）のため総額説明が必須',
      '【接客重要】Snapdragon X（Arm版）は一部プリンタ・古い業務ソフト・PCゲーム非対応のため用途確認が必要'
    ],
    recommendFor: 'デザイン性と画面の見やすさ・電池持ちを重視する大学生、タブレット兼PC（Pro）を求める方'
  },
  {
    id: 'mouse',
    maker: 'マウスコンピューター',
    company: 'マウスコンピューター（MCJグループ）',
    os: 'Windows',
    badge: '国内生産・標準3年保証＆24時間サポート',
    color: 'amber',
    series: 'mouse / DAIV（クリエイター）/ G-Tune・NEXTGEAR（ゲーム）',
    priceBand: '9万円〜30万円',
    tags: ['support', 'cost', 'creator', 'game', 'durability'],
    summary: '長野県飯山工場での国内生産と、標準3年間センドバック保証＆24時間365日の国内電話サポートが最大の武器。普段使いの「mouse」、クリエイター向け「DAIV」、ゲーミング「G-Tune」まで高コスパで展開。',
    pros: [
      '標準3年保証＋24時間365日電話サポート付きで、長期保証の安心感と価格コスパを両立',
      '国内生産・全品検査による安定した品質と、メモリ16GB/32GBなど実用重視の余裕ある構成',
      '写真・動画編集特化の「DAIV」やゲーミング「G-Tune」は性能対価格が非常に優秀'
    ],
    cons: [
      '大手家電メーカーほど一般認知が高くないため、接客時に「国内生産＋3年保証」の強みを言語化して伝える必要がある',
      '超薄型ファッション重視より実用・性能・保証バランス重視の設計'
    ],
    recommendFor: 'コスパも欲しいが国内サポート・3年保証の安心感も譲れない方、動画編集（DAIV）やPCゲーム（G-Tune）用途'
  },
  {
    id: 'vaio',
    maker: 'VAIO（バイオ）',
    company: 'VAIO株式会社（長野県安曇野）',
    os: 'Windows',
    badge: '安曇野品質・打鍵感＆会議特化モバイル',
    color: 'slate',
    series: 'VAIO SX14-R / SX14 / F14・F16',
    priceBand: '14万円〜32万円',
    tags: ['business', 'design', 'light', 'ports', 'durability'],
    summary: '旧ソニーPC事業から独立し、長野県安曇野本社で全数品質チェック（安曇野FINISH）を実施。画面を開くとキーボードが傾斜する打ちやすい構造、AIノイズキャンセリングによるWeb会議品質、豊富な端子が魅力。',
    pros: [
      'チルトアップキーボード・静かな打鍵音・強力なAIノイズキャンセリングでテレワーク/Web会議の快適さが随一',
      '薄型軽量ボディにHDMI・有線LAN・USB-A/Cを標準装備し、ビジネス現場で変換アダプタ要らず',
      '「VAIO F14/F16」は14〜16万円台から狙える定番シリーズとして個人・学生にも手が届きやすい'
    ],
    cons: [
      'フラッグシップのSX系は20万円超のプレミアム価格帯で、純粋なスペック単価は海外勢に譲る',
      '3Dゲーム向けではない'
    ],
    recommendFor: 'デザイン・ブランド感・打ちやすさ・Web会議品質にこだわる社会人・経営層・こだわりの学生'
  },
  {
    id: 'apple',
    maker: 'Apple（MacBook）',
    company: 'Apple（アップル）',
    os: 'macOS',
    badge: 'Neo 12万〜＆Air/Pro・静音・iPhone連携',
    color: 'zinc',
    series: 'MacBook Neo (13型) / MacBook Air (13/15型) / MacBook Pro (14/16型)',
    priceBand: '12万円〜40万円（Neo 11.98万〜 / Air 22.48万〜）',
    tags: ['mac', 'battery', 'creator', 'design', 'light', 'student', 'cost'],
    summary: '2026年登場の入門機「MacBook Neo（A18 Pro・119,800円〜）」から、主力の「MacBook Air（M5・16GB標準）」、上位「MacBook Pro」まで3階層を展開。バッテリー駆動でも性能が落ちず、iPhone連携（AirDrop等）とApple Intelligenceが強み。',
    pros: [
      '「MacBook Neo（13型・1.23kg）」はA18 Pro搭載で119,800円〜（512GB Touch ID付 137,800円）とMac史上屈指の手頃さで学生・入門層に大人気',
      '「MacBook Air（M5）」はファンレス完全無音・16GB標準・外部画面2台対応で4〜5年快適。Proは本格動画編集・開発まで無敵',
      'iPhoneとの連携（AirDrop・iCloud・iPhoneミラーリング）とユニファイドメモリ効率・高いリセールバリューが魅力'
    ],
    cons: [
      '【MacBook Neo確認必須】メモリ8GB固定（増設不可）・Touch IDは512GBのみ・キーボードバックライト非搭載・USB-C×2（片側はUSB 2）・外部画面1台まで',
      '【接客必須確認】大学の学部指定（理工系・会計・Access等）や職場でWindows必須ソフトがないか確認が必要。最新PCゲームはWindows（RTX機）を推奨'
    ],
    recommendFor: 'iPhone/iPadユーザー、予算12〜14万円で初めてのMac（Neo）、または静音・電池持ち・長期快適さ重視の学生＆クリエイター（Air/Pro）'
  },
  {
    id: 'hp',
    maker: 'HP（エイチピー）',
    company: '日本HP（Hewlett-Packard）',
    os: 'Windows',
    badge: 'デザイン×高コスパ・軽量Aeroが人気',
    color: 'teal',
    series: 'HP OmniBook / Pavilion Aero 13 / EliteBook / Victus・OMEN',
    priceBand: '8万円〜26万円',
    tags: ['cost', 'light', 'design', 'student', 'game'],
    summary: '世界シェアトップクラス。特に約990gの超軽量モバイル「Aero 13」シリーズは10万円台前半から買える驚異のコスパで学生に大人気。新ブランド「OmniBook」やゲーミング「Victus / OMEN」も充実。',
    pros: [
      '約990g軽量モバイルを10万円台前半で実現する「Aero」系など、軽さ×価格のバランスが抜群',
      '海外勢の中でもクセのない洗練されたシルバー/ホワイト系デザインで老若男女に提案しやすい',
      'エントリー〜ビジネス（OmniBook/EliteBook）・ゲーミング（Victus/OMEN）まで全方位ラインナップ'
    ],
    cons: [
      '一部モデルのキーボード配列（右端にHome/PgUp列がある等）に独特のクセがあるため、打鍵確認を案内すると親切',
      'Pavilion / Envy等から「OmniBook」系へのブランド再編過渡期のため、旧名と新名が混在'
    ],
    recommendFor: '「1kg前後の軽いPCを10万円台で欲しい」大学生・社会人、見た目とコスパを両立したい方'
  },
  {
    id: 'asus',
    maker: 'ASUS（エイスース）',
    company: 'ASUS（エイスース / 台湾）',
    os: 'Windows',
    badge: '美麗OLED液晶・革新的＆ゲーミング最強格',
    color: 'violet',
    series: 'Zenbook / Vivobook / ExpertBook / ROG・TUF Gaming',
    priceBand: '8万円〜32万円',
    tags: ['oled', 'cost', 'game', 'creator', 'light'],
    summary: 'マザーボード世界最大手ならではの技術力。同価格帯では頭一つ抜けた「美しい有機EL（OLED）ディスプレイ」をZenbook/Vivobookに積極採用し、ゲーミング「ROG / TUF」や超軽量「Zenbook A14」でも存在感が大きい。',
    pros: [
      '10万円台前半から鮮やかな有機EL（OLED）ディスプレイ搭載機を選べ、写真・映画・動画編集の見栄えが抜群',
      '約900g〜1kgクラスの超軽量モデル（Zenbook A14等）や、高冷却ゲーミング（ROG / TUF）の技術力が高い',
      '同価格帯でのスペック密度（CPU/RAM/画面品質）が非常に高くコスパ優秀'
    ],
    cons: [
      '有機EL（OLED）は光沢パネルが多いため、蛍光灯の映り込みを嫌う事務作業中心の方は非光沢液晶と比べてもらうと安心',
      'Zenbook A14など一部モデルはSnapdragon X（Arm版）採用のため互換性確認が必要'
    ],
    recommendFor: '画面の綺麗さ（映画・写真・動画編集）にこだわる方、コスパ良く高性能＆ゲーミングPCを選びたい方'
  }
];

export const LAPTOP_USE_CASES = [
  {
    id: 'office_web',
    label: 'ネット・書類作成・家計簿',
    sub: 'Web / YouTube / Word・Excel'
  },
  {
    id: 'student',
    label: '大学・就活・レポート＆Zoom',
    sub: '4年間使う学生の定番用途'
  },
  {
    id: 'business_mobile',
    label: '仕事・テレワーク・営業',
    sub: '会議・資料作成・マルチタスク'
  },
  {
    id: 'photo_video',
    label: '写真現像・動画編集',
    sub: 'Lightroom / Premiere / CapCut'
  },
  {
    id: 'gaming_stream',
    label: '3Dゲーム・配信・3DCG',
    sub: 'FPS / オープンワールド / OBS'
  },
  {
    id: 'programming',
    label: 'プログラミング・IT学習',
    sub: 'コード開発 / Docker / 理工系'
  }
];

export const LAPTOP_PERSONAS = [
  {
    id: 'uni_arts',
    label: '大学生（文系・毎日通学）',
    desc: 'レポート・Zoom・大学無料Officeあり・予算13〜18万円',
    state: {
      useCase: 'student',
      mobility: 'daily',
      osPref: 'either',
      officeNeed: 'free_license',
      budget: '13_20',
      priorities: { light: true, battery: true, support: false, bigscreen: false, oled: false, ports: false }
    }
  },
  {
    id: 'telework_biz',
    label: '社会人テレワーク＆外出',
    desc: 'Office必要・Excel/会議多め・14型持ち運び・予算13〜20万円',
    state: {
      useCase: 'business_mobile',
      mobility: 'sometimes',
      osPref: 'windows',
      officeNeed: 'need',
      budget: '13_20',
      priorities: { light: true, battery: true, support: false, bigscreen: false, oled: false, ports: true }
    }
  },
  {
    id: 'home_senior',
    label: '自宅メイン・大画面で安心',
    desc: 'ネット・書類・大画面テンキー＆国内サポート希望・予算13万円前後',
    state: {
      useCase: 'office_web',
      mobility: 'home',
      osPref: 'windows',
      officeNeed: 'need',
      budget: '8_13',
      priorities: { light: false, battery: false, support: true, bigscreen: true, oled: false, ports: false }
    }
  },
  {
    id: 'video_creator',
    label: '動画編集・写真クリエイター',
    desc: '4K編集・綺麗な画面・メモリ余裕重視・予算20万円〜',
    state: {
      useCase: 'photo_video',
      mobility: 'sometimes',
      osPref: 'either',
      officeNeed: 'none',
      budget: '20_plus',
      priorities: { light: false, battery: false, support: false, bigscreen: false, oled: true, ports: false }
    }
  },
  {
    id: 'pc_gamer',
    label: '3Dゲーム＆配信入門',
    desc: '専用RTX GPU必須・Windows指定・自宅据え置き',
    state: {
      useCase: 'gaming_stream',
      mobility: 'home',
      osPref: 'windows',
      officeNeed: 'none',
      budget: '13_20',
      priorities: { light: false, battery: false, support: false, bigscreen: true, oled: false, ports: true }
    }
  }
];

export const LAPTOP_POP_PRESETS = [
  {
    id: 'student_top3',
    label: '大学生王道3社比較',
    items: [
      {
        label: '富士通 FMV UH (超軽量)',
        maker: '富士通（FMV）',
        cpuId: 'intel_ultra5_h',
        ram: 16,
        ssd: 512,
        gpuId: 'integrated',
        screenSize: 14.0,
        weight: 0.85,
        office: 'included',
        price: 189800
      },
      {
        label: 'Surface Laptop (13.8型)',
        maker: 'Microsoft（Surface）',
        cpuId: 'snapdragon_x_plus',
        ram: 16,
        ssd: 512,
        gpuId: 'integrated',
        screenSize: 13.8,
        weight: 1.34,
        office: 'included',
        price: 179800
      },
      {
        label: 'MacBook Air (13型 M5)',
        maker: 'Apple（MacBook）',
        cpuId: 'apple_m5',
        ram: 16,
        ssd: 512,
        gpuId: 'integrated',
        screenSize: 13.6,
        weight: 1.23,
        office: 'none',
        price: 224800
      }
    ]
  },
  {
    id: 'macbook_neo_compare',
    label: 'MacBook Neo vs Air vs 高コスパWin',
    items: [
      {
        label: 'MacBook Neo (A18 Pro / 512GB)',
        maker: 'Apple（MacBook）',
        cpuId: 'apple_a18_pro',
        ram: 8,
        ssd: 512,
        gpuId: 'integrated',
        screenSize: 13.0,
        weight: 1.23,
        office: 'none',
        price: 137800
      },
      {
        label: 'MacBook Air 13 (M5 / 16GB)',
        maker: 'Apple（MacBook）',
        cpuId: 'apple_m5',
        ram: 16,
        ssd: 512,
        gpuId: 'integrated',
        screenSize: 13.6,
        weight: 1.23,
        office: 'none',
        price: 224800
      },
      {
        label: 'HP Aero 13 (Ryzen AI 5 / 16GB)',
        maker: 'HP（エイチピー）',
        cpuId: 'amd_ryzen_ai5',
        ram: 16,
        ssd: 512,
        gpuId: 'integrated',
        screenSize: 13.3,
        weight: 0.99,
        office: 'none',
        price: 129800
      }
    ]
  },
  {
    id: 'budget_trap',
    label: '安売りPCの罠（N100/8GB vs 王道）',
    items: [
      {
        label: '特価モデル（N100 / 8GB）',
        maker: 'Lenovo（レノボ）',
        cpuId: 'intel_n150',
        ram: 8,
        ssd: 256,
        gpuId: 'integrated',
        screenSize: 15.6,
        weight: 1.65,
        office: 'none',
        price: 64800
      },
      {
        label: '王道コスパ機（Ryzen 5 / 16GB）',
        maker: 'HP（エイチピー）',
        cpuId: 'amd_ryzen5_u',
        ram: 16,
        ssd: 512,
        gpuId: 'integrated',
        screenSize: 14.0,
        weight: 0.99,
        office: 'none',
        price: 109800
      },
      {
        label: '安心3年保証（Core Ultra 5 / 16GB）',
        maker: 'マウスコンピューター',
        cpuId: 'intel_ultra5_h',
        ram: 16,
        ssd: 512,
        gpuId: 'integrated',
        screenSize: 14.0,
        weight: 1.29,
        office: 'none',
        price: 129800
      }
    ]
  },
  {
    id: 'creator_gpu',
    label: '動画編集・ゲーム（内蔵GPU vs RTX）',
    items: [
      {
        label: 'ASUS Zenbook OLED (内蔵GPU)',
        maker: 'ASUS（エイスース）',
        cpuId: 'amd_ryzen_ai9',
        ram: 32,
        ssd: 1024,
        gpuId: 'integrated',
        screenSize: 14.0,
        weight: 1.2,
        office: 'none',
        price: 219800
      },
      {
        label: 'mouse DAIV (RTX 5060)',
        maker: 'マウスコンピューター',
        cpuId: 'intel_ultra7_h',
        ram: 32,
        ssd: 1024,
        gpuId: 'rtx_mid',
        screenSize: 16.0,
        weight: 1.95,
        office: 'none',
        price: 249800
      },
      {
        label: 'MacBook Pro 14 (M5 Pro)',
        maker: 'Apple（MacBook）',
        cpuId: 'apple_m5_pro',
        ram: 24,
        ssd: 1024,
        gpuId: 'integrated',
        screenSize: 14.2,
        weight: 1.55,
        office: 'none',
        price: 279800
      }
    ]
  }
];

export const LAPTOP_NG_CASES = [
  {
    ngTitle: 'NG①：「Core i5 / Ryzen 5 なので安心です！」と世代・末尾を見ずに案内',
    whyBad: '3世代前の旧Core i5や下位設計のRyzen 5 7520U、省電力U系と高性能H系では処理能力に2倍以上の差がつきます。',
    goodTalk: '「同じ“5”でも世代や末尾の記号（省電力のU/Vか、高性能なHか）で実力が変わります。こちらは最新世代なので4〜5年余裕で使えますよ」'
  },
  {
    ngTitle: 'NG②：大学生に確認せず「Office付属モデル」をそのまま販売',
    whyBad: '多くの大学は在学中に無料で使える「Microsoft 365 Education」を提供しています。確認せず付属機を売ると2〜3万円の重複出費になりクレームの元に。',
    goodTalk: '「大学からOfficeが無料配布されることが多いので、まず入学案内をご確認ください。配布があればOfficeなしモデルで2〜3万円おトクになります」'
  },
  {
    ngTitle: 'NG③：「動画編集やゲームもしたい」方に内蔵GPU機やN100を案内',
    whyBad: 'CPUスコアがそこそこでも専用GPU（GeForce RTX等）がないと最新3Dゲームはカクつき、N100ではブラウザ複数タブやZoomだけでも重くなります。',
    goodTalk: '「3Dゲームや本格的な動画編集はCPUだけでなく映像専用のGPU（RTXなど）が必須です。用途に合うグラフィック搭載機から選びましょう」'
  },
  {
    ngTitle: 'NG④：「Windowsでメモリ8GBでもネットとOfficeなら大丈夫」と4年利用に案内',
    whyBad: '現代のWindows 11＋Chrome複数タブ＋Zoom＋Office＋AI機能だけで簡単に7〜8GB消費します。しかも薄型ノートはメモリ増設不可がほとんど。',
    goodTalk: '「スマホと同じくPCもメモリ（RAM）は作業机の広さで、今の薄型ノートは後から増設できません。Windowsを長く快適に使うなら16GBが標準ラインです」'
  },
  {
    ngTitle: 'NG⑤：Arm版Windows（Snapdragon X）を互換性確認せずに販売',
    whyBad: 'Surface等のSnapdragon X搭載機は電池持ち抜群ですが、古いプリンタドライバ・会計/業務ソフト・一部オンラインゲームが動かない場合があります。',
    goodTalk: '「電池持ちはトップクラスですが、Arm版Windowsのため特殊な業務ソフトや古いプリンタをお使いの場合は事前確認が必要です。不安ならIntel/AMD機が安心です」'
  },
  {
    ngTitle: 'NG⑥：Surface Proの本体価格だけ伝えてキーボード別売りを見落とす',
    whyBad: 'Surface Proは本体単体ではタブレット扱いで、純正キーボード＆ペンを足すと＋3〜5万円ほど予算が跳ね上がります。',
    goodTalk: '「Surface Proはキーボードが別売りなので、総額だとプラス3〜5万円かかります。ノートPC形状でよければキーボード一体型のSurface Laptopの方が総額を抑えられます」'
  },
  {
    ngTitle: 'NG⑦：「Copilot+ PC（NPU）がないとChatGPTやAIは使えません」と案内',
    whyBad: 'ブラウザで使うChatGPT・Gemini・クラウド版Copilotはサーバー側で処理されるため、NPU非搭載PCでも問題なく使えます。過剰な不安を煽ると不信感につながります。',
    goodTalk: '「ChatGPT等のクラウドAIはどのPCでも使えます。Copilot+ PC（NPU 40 TOPS以上）は、Web会議の背景ぼかし・リアルタイム翻訳・AI検索などを電池消費を抑えてローカル実行できる将来安心モデルです」'
  },
  {
    ngTitle: 'NG⑧：「Core Ultra / Ryzen搭載なら全部 Copilot+ PC です」とTOPS未確認で案内',
    whyBad: 'NPU内蔵でも「Core Ultra 200H/U（13 TOPS）」「Core Ultra 100系（11 TOPS）」「旧Ryzen 8000系（16 TOPS）」は40 TOPS未満のためCopilot+ PC対象外。さらにRAM 16GB・SSD 256GB以上も必須条件です。',
    goodTalk: '「Copilot+ PCの公式条件は『NPU 40 TOPS以上・RAM 16GB以上・SSD 256GB以上』です。Core Ultra 200V系・Ryzen AI 300系・Snapdragon X系など40 TOPS超モデルか店頭POPで確認しましょう」'
  }
];
