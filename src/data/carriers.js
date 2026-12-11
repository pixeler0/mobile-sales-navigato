export const ALL_CARRIER_KEYS = [
  'docomo',
  'ahamo',
  'au',
  'uq',
  'povo',
  'softbank',
  'ymobile',
  'linemo',
  'rakuten'
];

export const CARRIER_STYLES = {
  docomo: {
    name: 'NTT docomo',
    badgeBg: 'bg-rose-100 text-rose-800 border-rose-200',
    accent: 'border-rose-500',
    bar: 'bg-rose-600',
    lightBg: 'bg-rose-50/60',
    text: 'text-rose-600'
  },
  ahamo: {
    name: 'ahamo (docomo)',
    badgeBg: 'bg-violet-100 text-violet-800 border-violet-200',
    accent: 'border-violet-500',
    bar: 'bg-violet-600',
    lightBg: 'bg-violet-50/60',
    text: 'text-violet-600'
  },
  au: {
    name: 'au (KDDI)',
    badgeBg: 'bg-orange-100 text-orange-800 border-orange-200',
    accent: 'border-orange-500',
    bar: 'bg-orange-500',
    lightBg: 'bg-orange-50/60',
    text: 'text-orange-600'
  },
  uq: {
    name: 'UQ mobile (KDDI)',
    badgeBg: 'bg-sky-100 text-sky-800 border-sky-200',
    accent: 'border-sky-500',
    bar: 'bg-sky-500',
    lightBg: 'bg-sky-50/60',
    text: 'text-sky-600'
  },
  povo: {
    name: 'povo2.0 (KDDI)',
    badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
    accent: 'border-amber-500',
    bar: 'bg-amber-500',
    lightBg: 'bg-amber-50/60',
    text: 'text-amber-700'
  },
  softbank: {
    name: 'SoftBank',
    badgeBg: 'bg-slate-200 text-slate-800 border-slate-300',
    accent: 'border-slate-500',
    bar: 'bg-slate-600',
    lightBg: 'bg-slate-50/60',
    text: 'text-slate-700'
  },
  ymobile: {
    name: 'Y!mobile',
    badgeBg: 'bg-red-100 text-red-800 border-red-200',
    accent: 'border-red-500',
    bar: 'bg-red-500',
    lightBg: 'bg-red-50/60',
    text: 'text-red-600'
  },
  linemo: {
    name: 'LINEMO (SoftBank)',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    accent: 'border-emerald-500',
    bar: 'bg-emerald-500',
    lightBg: 'bg-emerald-50/60',
    text: 'text-emerald-600'
  },
  rakuten: {
    name: '楽天モバイル',
    badgeBg: 'bg-pink-100 text-pink-800 border-pink-200',
    accent: 'border-pink-600',
    bar: 'bg-pink-600',
    lightBg: 'bg-pink-50/60',
    text: 'text-pink-600'
  }
};

export const CARRIER_INFO = {
  docomo: { label: 'docomo', short: 'docomo', bg: 'bg-rose-50 text-rose-700 border-rose-200' },
  au: { label: 'au', short: 'au', bg: 'bg-orange-50 text-orange-700 border-orange-200' },
  softbank: { label: 'SoftBank', short: 'SB', bg: 'bg-slate-100 text-slate-700 border-slate-300' },
  ymobile: { label: 'Y!mobile', short: 'YM', bg: 'bg-red-50 text-red-700 border-red-200' },
  uq: { label: 'UQ mobile', short: 'UQ', bg: 'bg-sky-50 text-sky-700 border-sky-200' }
};

// 通信プランキャリアと端末の販売チャネル・互換マッピング
export const PLAN_TO_DEVICE_HANDLING = {
  docomo: { direct: ['docomo'], parent: [], simFreeFriendly: true, note: 'ドコモ店頭取扱 / SIMフリー持込可' },
  ahamo: { direct: [], parent: ['docomo'], simFreeFriendly: true, note: 'ahamoサイト・ドコモ版/SIMフリー版で利用可' },
  au: { direct: ['au'], parent: [], simFreeFriendly: true, note: 'au店頭取扱 / SIMフリー持込可' },
  uq: { direct: ['uq'], parent: ['au'], simFreeFriendly: true, note: 'UQ店頭取扱（au版/SIMフリーもそのまま利用可）' },
  povo: { direct: [], parent: ['au', 'uq'], simFreeFriendly: true, note: 'au/UQ版・SIMフリー端末を持ち込み利用' },
  softbank: { direct: ['softbank'], parent: [], simFreeFriendly: true, note: 'ソフトバンク店頭取扱 / SIMフリー持込可' },
  ymobile: { direct: ['ymobile'], parent: ['softbank'], simFreeFriendly: true, note: 'ワイモバイル店頭取扱（SB版/SIMフリーも利用可）' },
  linemo: { direct: [], parent: ['softbank', 'ymobile'], simFreeFriendly: true, note: 'ソフトバンク系端末・SIMフリーを持ち込み利用' },
  rakuten: { direct: [], parent: [], simFreeFriendly: true, note: 'SIMフリー端末・各社SIMロック解除品で利用可' }
};

export const MAKERS = [
  'iPhone',
  'GALAXY',
  'Pixel',
  'Xperia',
  'AQUOS',
  'arrows',
  'OPPO',
  'motorola',
  'nubia',
  'その他',
  'シニアスマホ'
];

export const MAKER_GUIDE_INFO = [
  {
    maker: 'iPhone',
    company: 'Apple（アップル）',
    os: 'iOS',
    badge: '国内シェアNo.1・高リセール',
    color: 'slate',
    summary: 'Aシリーズチップによる圧倒的なシングルスレッド性能（Geekbench 6）と3Dゲームの最適化、直感的な操作性、動画撮影の強さが魅力。2026年7月・9月の価格改定により最安のiPhone 17eでも124,800円〜となりましたが、数年使っても高く売れるリセールバリューの高さは健在です。',
    pros: ['Geekbench 6シングル性能＆3Dゲーム最適化がトップクラス（17eのA19でも3,595点でAndroid最上位に並ぶ）', 'iOSとハードの一体設計によりメモリ効率が高く、Androidより比較的少ないRAM容量でも高いパフォーマンスを発揮', '動画撮影の手ブレ補正・マイク音質・自然な色味が優秀、6年以上の長期OSサポート＆高い下取り（リセール）価格'],
    cons: ['2026年の価格改定で全モデル12万円超（17e:124,800円〜 / 17:159,800円〜 / Air:189,800円〜）へ値上がり', 'iPhone Airなど極薄機は連続3Dゲームで熱垂れ（3DMark安定率約61%）しやすい', '全機種microSDカード非対応、iPhone Duo以外はFace IDのみ'],
    recommendFor: '失敗したくない人、普段使いのサクサク感や3Dゲームを快適に遊びたい人、2〜4年ごとに高い下取り・返却プログラムで買い替えたい人'
  },
  {
    maker: 'GALAXY',
    company: 'Samsung（サムスン）',
    os: 'Android (One UI)',
    badge: 'Android世界No.1・完成度抜群',
    color: 'indigo',
    summary: 'コンパクトなS無印から光学5倍望遠＆Sペン対応のUltra、さらに薄型軽量化した折りたたみ（Z Fold8 / Flip8）や高コスパAシリーズまで全方位に隙がない王道ブランド。',
    pros: ['S26系は「Snapdragon 8 Elite Gen 5 for Galaxy」搭載で3DMark WLE 6,500〜7,450点とAndroid最高峰のGPU性能', 'S26無印（167g）でも専用光学3倍望遠レンズを搭載', 'Galaxy AI（リアルタイム通訳・画像編集）とOne UIの使い勝手が抜群'],
    cons: ['SシリーズやZシリーズはmicroSD非対応（A25のみ対応）', 'S26無印や折りたたみ系はピーク性能が高い一方、長時間高負荷時は発熱でクロック制御が入りやすい'],
    recommendFor: 'Androidで3Dゲームもカメラも妥協したくない人、ライブ撮影（Ultra）や折りたたみ機を選びたい人'
  },
  {
    maker: 'Pixel',
    company: 'Google（グーグル）',
    os: 'Android (純正)',
    badge: 'AI機能・カメラ補正・7年保証',
    color: 'emerald',
    summary: 'Google純正スマホ。最新AI「Gemini」や写真編集（ベストテイク・消しゴムマジック）、7年間のOSアップデート保証が強み。Pixel 11では無印モデルにも光学5倍望遠が搭載。',
    pros: ['シャッターを押すだけで夜景も人物も綺麗に写るAIカメラ処理', 'Pixel 11無印でも光学5倍望遠レンズ搭載', '7年間のOS・セキュリティ更新保証で長く安心して使える'],
    cons: ['独自チップ「Tensor G6」はGeekbench 6シングル2,700点台と普段使いは高速な一方、3DMark WLEは約3,300点で同価格帯のiPhone/Galaxyに劣る', 'microSDカード非対応'],
    recommendFor: '難しい設定なしで綺麗な写真を撮りたい人、最新AI機能をフル活用したい人、1台を長く使いたい人'
  },
  {
    maker: 'Xperia',
    company: 'SONY（ソニー）',
    os: 'Android',
    badge: 'カメラ・音響・microSD＆ジャック搭載',
    color: 'blue',
    summary: 'ソニーのカメラ技術（α）・映像技術（BRAVIA）・音響技術（WALKMAN）を結集。ハイエンドでも「イヤホンジャック」「工具不要microSDスロット」「ノッチなし画面」を貫く唯一無二の存在。',
    pros: ['Xperia 1 VIIIは48MP 70mm単焦点望遠（大型1/1.56型センサー）と最高峰SD 8 Elite Gen 5（3DMark 6,900点＋高安定率）を搭載', '全機種で最大2TBのmicroSDXCカードと有線イヤホンジャックに対応', '直接給電(HSパワーコントロール)＆フロントステレオスピーカーがゲームにも優秀'],
    cons: ['1 VIIIはソニーストア定価23.5万円〜、10 VIIIも9.9万円と他社同クラスより価格が高め', '生体認証が側面指紋認証のみ（顔認証非搭載）'],
    recommendFor: '音楽・映画・カメラにこだわる人、ハイエンド機でもSDカードや有線イヤホンを使いたい人'
  },
  {
    maker: 'AQUOS',
    company: 'SHARP（シャープ）',
    os: 'Android',
    badge: 'Pro IGZO省電力・高安定性',
    color: 'sky',
    summary: '省電力と滑らかさを両立する「Pro IGZO OLED」ディスプレイと国内ユーザーのツボを押さえた安心設計。sense11は157g・7.6mmの薄型軽量ボディと3DMark負荷維持率99%の発熱しにくさ、6年セキュリティ更新が魅力。',
    pros: ['アイドリングストップ機能付きPro IGZO画面（sense11はピーク3000nit）で電池持ちが非常に良い', 'sense11（157g・7.6mm）など軽量・99%近い熱安定率・IP69＆MIL規格耐衝撃・泡ハンドソープ洗い対応', 'マスク対応顔認証＋指紋認証、microSD最大2TB対応（R9 pro / R11除く）など実用性抜群'],
    cons: ['R9 proやsense11は同価格帯の他社機比でGPU性能（3DMark WLE）が控えめなため、重い3Dゲーム最高設定には不向き'],
    recommendFor: '電池持ちと軽さ・丈夫さを重視する人、ライカ監修の自然なカメラ画質を楽しみたい人'
  },
  {
    maker: 'arrows',
    company: 'FCNT（エフシーエヌティー）',
    os: 'Android',
    badge: 'まる洗い高耐久・自律神経測定・長寿命電池',
    color: 'cyan',
    summary: '旧富士通系ブランド。落下や水濡れに強いMIL規格・IP69高耐久設計に加え、泡ハンドソープでの丸洗いやアルコール除菌、独自の「自律神経活性度測定」など健康・安心機能が充実。',
    pros: ['IPX6/IPX8/IPX9防水＆MIL規格耐衝撃でケースなしでも安心の頑丈さ', '4〜5年後も電池が劣化しにくい長寿命充電制御とmicroSD対応', 'arrows Alpha 2はDimensity 8350 Extreme搭載で3DMark WLE 3,079点とゲーム性能も優秀'],
    cons: ['専用光学望遠レンズ搭載モデルはない（We3はGPU控えめで軽作業向け）'],
    recommendFor: 'スマホを長く清潔・頑丈に使いたい人、8万円台でゲームもこなせる高性能国内機（Alpha 2）が欲しい人'
  },
  {
    maker: 'OPPO',
    company: 'OPPO（オッポ）',
    os: 'Android (ColorOS)',
    badge: '7000mAh超大容量電池＆高コスパ',
    color: 'teal',
    summary: 'ミドル定番の「Reno A」シリーズが有名。最新のReno15 AやフラッグシップのFind X9では、薄型ボディに「7,000mAh」のシリコンカーボン超大容量バッテリーとおサイフケータイを搭載。',
    pros: ['Find X9は149,800円でDimensity 9500（3DMark WLE 7,184点）＆7025mAh＆ハッセルブラッド3倍望遠を全載せ', 'Reno15 Aは7000mAh超大容量バッテリー＋80W急速充電＋FeliCa＋防水防塵で抜群のスタミナ', 'AI消しゴムや急速充電など日常の快適機能が充実'],
    cons: ['Reno15 A / 13 AはSoCがSnapdragon 6 Gen 1（WLE約720点）のため、重い3Dゲームには向かない'],
    recommendFor: 'モバイルバッテリーを持ち歩きたくない電池持ち最優先の人、15万円前後で最高性能ハイエンド（Find X9）が欲しい人'
  },
  {
    maker: 'motorola',
    company: 'Motorola（モトローラ）',
    os: 'Android',
    badge: '縦折りrazrシリーズ＆急速充電ミドル',
    color: 'purple',
    summary: '閉じたままアプリが使える縦折り「motorola razr 60 / 60 Ultra」、光学3倍望遠の高コスパミドル「edge 60」、PANTONEカラー＆MIL規格・5,200mAh搭載のエントリー「moto g37 / g37j」を展開。',
    pros: ['razr 60 / 60 Ultraは3.6〜4.0 inchの大型外画面を備えたファッショナブルな縦折りスマホ（おサイフ対応）', 'edge 60は5〜6万円台で「光学3倍望遠カメラ」とIP68/IP69防水を備えた高コスパ機', 'moto g37 / g37jは6.7インチ120Hz・5,200mAh・IP64・MIL規格・おサイフ対応でコスパ抜群（ドコモ/SB版はRAM 8GB）'],
    cons: ['razr 60無印やedge 60はDimensity 7400系（WLE約1,000点）のため、重い3Dゲームよりは日常・カメラ向き'],
    recommendFor: 'おしゃれな縦折りスマホ（razr）を使いたい人、ミドル価格帯で光学3倍ズームが欲しい人'
  },
  {
    maker: 'nubia',
    company: 'ZTE（ヌビア）',
    os: 'Android',
    badge: '圧倒的な低価格・高コスパ折りたたみ',
    color: 'rose',
    summary: 'Y!mobile等を中心に展開。6.8インチ120Hz大画面＆AI通話アシスト搭載の「nubia S3」や、2万円台でおサイフ・防水を備えた「nubia S2 / S2e」、6万円台の縦折り「nubia Flip 3」、17万円台の横折り「nubia Fold」など高コスパモデルを展開。',
    pros: ['他社より大幅に抑えた価格で折りたたみスマホ（Flip 3 / Fold）や大画面エントリー機が手に入る', 'nubia S3はAI詐欺防止・LINE/Zoom対応通話録音・6.8インチ大画面、nubia Foldは6560mAh＋Snapdragon 8 Elite搭載', '全機種おサイフケータイ（FeliCa）にしっかり対応'],
    cons: ['Fold / Flip 3 / S3は防水がIPX4（生活防滴レベル）で、S3は前機種S2比でRAM 4GB・HD+画面に抑えられている点に留意'],
    recommendFor: 'とにかく安くスマホや折りたたみ機を手に入れたい人、AI通話アシスト付きの大画面機を求めるY!mobileユーザー'
  },
  {
    maker: 'その他',
    company: '京セラ（TORQUE/DIGNO）・Xiaomi（Redmi）・Natural AI',
    os: 'Android',
    badge: '個性派・超高耐久・AI特化',
    color: 'amber',
    summary: '電池パック交換可能で海水・2m落下に耐える最強タフネス「TORQUE G07」、ビジネス高耐久「DIGNO BX3」、7,000mAh超大容量＆6.9インチ大画面「Redmi 15 5G」、AI特化「Natural AI Phone」を収録。',
    pros: ['TORQUE G07は現代で唯一の「予備バッテリー着脱交換式」＆90%高い熱安定性のタフネス機', 'Redmi 15 5Gは3万円台で6.9 inch 144Hz大画面＆7,000mAh超大容量バッテリー＆50MPカメラ搭載'],
    cons: ['DIGNO BX3は法人・業務向け設計のためFeliCa非対応'],
    recommendFor: '登山・釣り・バイク・現場作業で最強の頑丈さを求める人（TORQUE）、大画面・超大容量電池コスパ機を求める人'
  },
  {
    maker: 'シニアスマホ',
    company: 'FCNT（らくらく） / ZTE（かんたんスマホ） / 京セラ（BASIO） / SHARP（シンプルスマホ）',
    os: 'Android (専用かんたんUI)',
    badge: '物理ボタン・大きな文字・迷惑電話対策',
    color: 'emerald',
    summary: '「電話」「メール」「ホーム」の専用物理ボタンや、押した感触がわかるタッチパネル、自動迷惑電話対策、家族の遠隔サポート・健康相談機能（かんたんスマホ5等）を備えたシニア・初心者向け安心モデル。',
    pros: ['光る物理ボタンと大きな文字でガラケーからの乗り換えでも迷わない', '詐欺・迷惑電話の自動警告や録音、遠隔画面サポート・健康相談（かんたんスマホ5）など安心機能が充実', '全機種が防水防塵・耐衝撃・おサイフケータイ・microSDに対応（かんたんスマホ5はRAM 6GB/ROM 128GBで余裕あり）'],
    cons: ['3Dゲームや高度なマルチタスクには非対応'],
    recommendFor: 'ご両親・祖父母へのプレゼント、初めてのスマートフォンで操作に不安がある方'
  }
];

export const TIER_INFO = {
  Entry: {
    label: 'エントリー',
    priceRange: '〜4.5万円',
    badgeClass: 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white'
  },
  Middle: {
    label: 'ミドル',
    priceRange: '5〜10万円',
    badgeClass: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
  },
  HighEnd: {
    label: 'ハイエンド(無印)',
    priceRange: '11〜15万円',
    badgeClass: 'bg-gradient-to-r from-purple-500 to-purple-700 text-white'
  },
  Flagship: {
    label: 'フラッグシップ(Pro/Ultra)',
    priceRange: '16万円〜',
    badgeClass: 'bg-gradient-to-r from-amber-500 to-amber-600 text-white'
  }
};

export const BENCHMARK_EXPLAINER = [
  {
    metric: 'Geekbench 6 (Single / Multi)',
    scope: 'iOS・Android 完全共通尺度',
    meaning: 'CPUの純粋な処理速度（Single＝アプリの起動・Web表示・文字入力のキビキビ感、Multi＝動画編集・AI処理・並列動作）',
    salesTip: '「iPhoneはAnTuTuが低めに出ますが、実はGeekbench 6シングルではiPhone 17e(A19)が3,595点でGalaxy S26(3,605点)と同等。日常のサクサク感は全く負けません」と説明できます。',
    thresholds: 'Single: 3,000+ 爆速 / 1,300〜2,900 快適 / 〜1,100 日常標準'
  },
  {
    metric: '3DMark Wild Life Extreme (WLE) & 安定率%',
    scope: 'iOS・Android 完全共通GPU尺度',
    meaning: '重い3Dゲームの描画実力（Peakスコア）と、20分連続負荷時の熱垂れ耐性（Stability %＝維持率）',
    salesTip: '「原神やFPSを長く遊ぶなら、3DMarkのピークだけでなく安定率も重要。超薄型のiPhone Air(安定61%)や縦折り機は熱制限が早く、AQUOS sense11(99%)やPro Max(79%)は熱に強いです」と具体的に伝えられます。',
    thresholds: 'WLE: 5,000+ 重量級3D最上位 / 2,500〜4,999 3D快適 / 900〜2,499 中画質・軽量 / 〜899 2D中心'
  },
  {
    metric: 'AnTuTu (総合 / GPU単体)',
    scope: 'Android同一世代内の参考＋GPU抜き出し',
    meaning: 'CPU・GPU・メモリ・UXを合算した総合指標（※iOSとAndroidでは計測方式・GPUエンジンが異なるため単純比較不可）',
    salesTip: 'Pixel 11 (総合193万 / WLE 3,260) や arrows We3 (総合61万 / WLE 380) のように「総合点の割にGPUだけ弱い機種」を見抜き、3Dゲーム用途でミスマッチを防ぐためにGPU単体欄を併記しています。',
    thresholds: 'AnTuTu GPU: 100万+ 最高設定 / 50万〜99万 中〜高画質 / 15万以下 2D・SNS中心'
  }
];

// プラン単体プリセット (App.jsx継承)
export const PRESETS = [
  {
    id: 'single_heavy',
    label: '単身・固定回線なし・ギガ無制限',
    desc: '自宅Wi-Fiなし・動画を毎月100GB以上使う方',
    state: {
      dataGB: 100,
      ageGroup: 'adult',
      broadband: 'none',
      denki: 'none',
      docomoYears: 'none',
      familyCarrier: 'none',
      familyCount: 1,
      card: 'rakuten',
      callType: 'short',
      allowAppCall: true,
      monthlySpend: 50000,
      currentBill: 7500,
      upgradeFrom: 'none',
      sbOuchiSumahoWari: false,
      needs: {
        singleFriendly: true,
        storeSupport: false,
        lineFree: false,
        overseas: false,
        dazn: false,
        unext: false
      }
    }
  },
  {
    id: 'docomo_family_light',
    label: 'ドコモ光＋dカード・月3GBライト層',
    desc: '自宅はドコモ光で外出先の通信が少ない方',
    state: {
      dataGB: 3,
      ageGroup: 'adult',
      broadband: 'docomo',
      denki: 'docomo',
      docomoYears: '20plus',
      familyCarrier: 'docomo',
      familyCount: 3,
      card: 'dcard_gold',
      callType: 'none',
      allowAppCall: false,
      monthlySpend: 80000,
      currentBill: 5500,
      upgradeFrom: 'none',
      sbOuchiSumahoWari: false,
      needs: {
        singleFriendly: false,
        storeSupport: true,
        lineFree: false,
        overseas: false,
        dazn: false,
        unext: false
      }
    }
  },
  {
    id: 'sb_ouchi_sumaho',
    label: 'SB光新規「おうちスマホ割」＋単身無制限',
    desc: 'おうちスマホ割(-2,860円)＋光割＋PayPayゴールドで単身でも大幅割引',
    state: {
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
      currentBill: 8000,
      upgradeFrom: 'none',
      sbOuchiSumahoWari: true,
      needs: {
        singleFriendly: false,
        storeSupport: true,
        lineFree: false,
        overseas: false,
        dazn: false,
        unext: false
      }
    }
  },
  {
    id: 'uq_to_au_upgrade',
    label: 'UQ➔au番号移行（アップグレード割）',
    desc: 'UQからauバリューリンクへ移行し1年間-2,640円割引を活用',
    state: {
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
      monthlySpend: 50000,
      currentBill: 4000,
      upgradeFrom: 'uq_to_au',
      sbOuchiSumahoWari: false,
      needs: {
        singleFriendly: false,
        storeSupport: true,
        lineFree: false,
        overseas: false,
        dazn: false,
        unext: false
      }
    }
  },
  {
    id: 'student_20gb',
    label: '高校生（18歳以下）・月15GB＆LINE重視',
    desc: '学割を活用して20GB前後を安く使いたい学生',
    state: {
      dataGB: 15,
      ageGroup: 'u18',
      broadband: 'au',
      denki: 'au',
      docomoYears: 'none',
      familyCarrier: 'au',
      familyCount: 3,
      card: 'aupay',
      callType: 'none',
      allowAppCall: true,
      monthlySpend: 10000,
      currentBill: 4500,
      upgradeFrom: 'none',
      sbOuchiSumahoWari: false,
      needs: {
        singleFriendly: false,
        storeSupport: false,
        lineFree: true,
        overseas: false,
        dazn: false,
        unext: false
      }
    }
  }
];

// 窓口接客用 プラン＋端末統合ペルソナ
export const SALES_PERSONAS = [
  {
    id: 'counter_cost_cut',
    badge: '月額見直し',
    label: '固定費ダウン・コスパセット',
    desc: '光なし単身・20〜30GB × コスパ重視ミドルクラス',
    plan: {
      dataGB: 20,
      ageGroup: 'adult',
      broadband: 'none',
      denki: 'none',
      docomoYears: 'none',
      familyCarrier: 'none',
      familyCount: 1,
      card: 'none',
      callType: 'short',
      allowAppCall: true,
      monthlySpend: 30000,
      currentBill: 8500,
      upgradeFrom: 'none',
      sbOuchiSumahoWari: false,
      needs: { singleFriendly: true, storeSupport: false, lineFree: false, overseas: false, dazn: false, unext: false }
    },
    device: {
      gameMode: 'light',
      cameraMode: 'good',
      prioBattery: true,
      prioLight: false,
      prioCost: true,
      prioRom: false,
      prioSenior: false,
      prioFoldable: false,
      makers: [...MAKERS]
    }
  },
  {
    id: 'counter_iphone_royal',
    badge: '一番人気',
    label: '王道iPhone / Pixel ハイエンドセット',
    desc: '家族割+光セット × 3大ブランド快適スペックモデル',
    plan: {
      dataGB: 30,
      ageGroup: 'adult',
      broadband: 'docomo',
      denki: 'none',
      docomoYears: 'none',
      familyCarrier: 'docomo',
      familyCount: 3,
      card: 'dcard_gold',
      callType: 'none',
      allowAppCall: false,
      monthlySpend: 80000,
      currentBill: 11000,
      upgradeFrom: 'none',
      sbOuchiSumahoWari: false,
      needs: { singleFriendly: false, storeSupport: true, lineFree: false, overseas: false, dazn: false, unext: false }
    },
    device: {
      gameMode: 'heavy',
      cameraMode: 'good',
      prioBattery: true,
      prioLight: false,
      prioCost: true,
      prioRom: true,
      prioSenior: false,
      prioFoldable: false,
      makers: ['iPhone', 'GALAXY', 'Pixel']
    }
  },
  {
    id: 'counter_gamer_unlim',
    badge: '3DMark重視',
    label: 'ヘビーゲーマー・無制限 × ハイエンドGPUセット',
    desc: '無制限プラン × Snapdragon/A20 Pro・高fps＆高冷却フラッグシップ',
    plan: {
      dataGB: 120,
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
      currentBill: 12000,
      upgradeFrom: 'none',
      sbOuchiSumahoWari: true,
      needs: { singleFriendly: false, storeSupport: true, lineFree: false, overseas: false, dazn: false, unext: false }
    },
    device: {
      gameMode: 'pro',
      cameraMode: 'good',
      prioBattery: true,
      prioLight: false,
      prioCost: false,
      prioRom: true,
      prioSenior: false,
      prioFoldable: false,
      makers: [...MAKERS]
    }
  },
  {
    id: 'counter_u18_debut',
    badge: '学割・親子',
    label: '中高生スマホデビュー × 安心セット',
    desc: 'U18学割・LINE重視 × 軽量・高耐久・コスパ良好モデル',
    plan: {
      dataGB: 20,
      ageGroup: 'u18',
      broadband: 'au',
      denki: 'au',
      docomoYears: 'none',
      familyCarrier: 'au',
      familyCount: 3,
      card: 'aupay',
      callType: 'none',
      allowAppCall: true,
      monthlySpend: 10000,
      currentBill: 6500,
      upgradeFrom: 'none',
      sbOuchiSumahoWari: false,
      needs: { singleFriendly: false, storeSupport: true, lineFree: true, overseas: false, dazn: false, unext: false }
    },
    device: {
      gameMode: 'light',
      cameraMode: 'good',
      prioBattery: true,
      prioLight: true,
      prioCost: true,
      prioRom: false,
      prioSenior: false,
      prioFoldable: false,
      makers: MAKERS.filter((m) => m !== 'シニアスマホ')
    }
  },
  {
    id: 'counter_senior',
    badge: 'シニア安心',
    label: 'シニア・初めてスマホ × 対面サポート',
    desc: '65歳以上割・5GB＋短時間通話 × 物理ボタン安心シニア機',
    plan: {
      dataGB: 5,
      ageGroup: 'senior65',
      broadband: 'au',
      denki: 'none',
      docomoYears: 'none',
      familyCarrier: 'none',
      familyCount: 1,
      card: 'aupay',
      callType: 'short',
      allowAppCall: false,
      monthlySpend: 20000,
      currentBill: 5500,
      upgradeFrom: 'none',
      sbOuchiSumahoWari: false,
      needs: { singleFriendly: false, storeSupport: true, lineFree: false, overseas: false, dazn: false, unext: false }
    },
    device: {
      gameMode: 'none',
      cameraMode: 'basic',
      prioBattery: true,
      prioLight: true,
      prioCost: true,
      prioRom: false,
      prioSenior: true,
      prioFoldable: false,
      makers: ['シニアスマホ', 'AQUOS', 'arrows', 'GALAXY']
    }
  },
  {
    id: 'counter_telephoto',
    badge: 'ライブ望遠',
    label: '推し活・ライブ撮影（光学3〜5倍望遠）セット',
    desc: 'ギガ無制限 × 専用望遠レンズ搭載 Pro/Ultraフラッグシップ',
    plan: {
      dataGB: 100,
      ageGroup: 'adult',
      broadband: 'au',
      denki: 'au',
      docomoYears: 'none',
      familyCarrier: 'au',
      familyCount: 3,
      card: 'aupay',
      callType: 'none',
      allowAppCall: false,
      monthlySpend: 50000,
      currentBill: 11500,
      upgradeFrom: 'uq_to_au',
      sbOuchiSumahoWari: false,
      needs: { singleFriendly: false, storeSupport: true, lineFree: false, overseas: true, dazn: false, unext: false }
    },
    device: {
      gameMode: 'heavy',
      cameraMode: 'telephoto',
      prioBattery: true,
      prioLight: false,
      prioCost: false,
      prioRom: true,
      prioSenior: false,
      prioFoldable: false,
      makers: ['iPhone', 'GALAXY', 'Pixel', 'Xperia', 'OPPO', 'AQUOS', 'motorola']
    }
  }
];
