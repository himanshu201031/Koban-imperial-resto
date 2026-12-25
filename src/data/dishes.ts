export interface DishItem {
  id: string;
  name: string;
  jpName: string;
  receiptName: string;
  priceUsd: number;
  priceJpy: number;
  priceInr: number;
  imageSrc: string;
  plateZoom: number;
  compartmentZoom: number;
  accentBg: string;
  category: string;
  menuGroup: 'Signature' | 'Bento Sides' | 'Teppan' | 'Pickles' | 'Rice';
  flavorNote: string;
  description: string;
  kcal: number;
  spicy?: boolean;
  vegetarian?: boolean;
}

export interface PairingItem {
  id: string;
  name: string;
  jpName: string;
  receiptName: string;
  priceUsd: number;
  priceJpy: number;
  priceInr: number;
  note: string;
}

export interface TastingAdItem {
  id: string;
  chapter: string;
  sealChar: string;
  kicker: string;
  title: string;
  subtitle: string;
  description: string;
  noteLeft: string;
  noteRight: string;
  imageSrc: string;
  accentTone: string;
  objectPosition?: string;
}

export interface ImperialMenuLine {
  id: string;
  name: string;
  jpName: string;
  detail: string;
  priceUsd: number;
  priceJpy: number;
  priceInr: number;
  dishId?: string;
  spicy?: boolean;
}

export interface BranchInfo {
  id: string;
  name: string;
  jpName: string;
  address: string;
  hours: string;
  phone: string;
  seating: string;
}

export const ASSETS = {
  woodenTray: '/src/assets/images/wooden_serving_tray_1797065911972.webp',
  chopstickHand: '/src/assets/images/chopstick_hand_transparent.webp',
  diningCounter: '/src/assets/images/dining_bento_counter_1797065913255.webp',
  diningPairings: '/src/assets/images/dining_tea_pairings_1797065913864.webp',
  imperialKoi: '/src/assets/images/imperial_koi_emblem_1797950327969.webp',
  lanternPavilion: '/src/assets/images/chinese_lantern_pavilion_1797950329026.webp',
  inkMountain: '/src/assets/images/ink_mountain_parchment_1797950330563.webp',
  pagodaMedallion: '/src/assets/images/pagoda_plum_medallion_1797950327732.webp',
  layerDishStack: '/src/assets/images/layer_dish_stack_1797950329888.webp',
  // Sumi-e ink-wash section backgrounds matching the Contact section style
  sumieSakuraMenu: '/src/assets/images/sumie_sakura_menu_bg_1797953022013.webp',
  sumieCraneWave: '/src/assets/images/sumie_crane_wave_bg_1797953023012.webp',
  sumieBambooTiming: '/src/assets/images/sumie_bamboo_timing_bg_1797953023355.webp',
  sumieToriiStory: '/src/assets/images/sumie_torii_story_bg_1797953024697.webp',
  // User-supplied tasting advertising poster assets (referenced directly)
  tastingAdOne: '/assets/media/image_d64a3628.webp',
  tastingAdTwo: '/assets/media/image_0f0606e5.webp',
  tastingAdThree: '/assets/media/image_69325b27.webp',
};

export const TASTING_ADS: TastingAdItem[] = [
  {
    id: 'ad-silk-noodle',
    chapter: 'ACT I · 拉麵飛泉',
    sealChar: '香',
    kicker: 'Imperial Tasting Campaign · 01',
    title: 'Hand-Pulled Ribbon Heat',
    subtitle: 'Glossy chili-oil noodles lifted above emerald silk felt.',
    description:
      'Slow-simmered Sichuan chili oil, roasted sesame paste, and springy hand-cut ribbons tossed to order before sealing inside our warm lacquer bowls.',
    noteLeft: '24-Hour Aged Chili Oil',
    noteRight: 'Wok-Kissed Sesame Broth',
    imageSrc: ASSETS.tastingAdOne,
    accentTone: '#C8281E',
    objectPosition: 'center 22%',
  },
  {
    id: 'ad-crimson-splash',
    chapter: 'ACT II · 紅油沸鼎',
    sealChar: '辣',
    kicker: 'Imperial Tasting Campaign · 02',
    title: 'The Crimson Broth Ritual',
    subtitle: 'Lotus root, enoki mushrooms, charred corn, and bok choy.',
    description:
      'Crisp mountain vegetables plunged into bright mala stock balanced with aromatic star anise, young ginger, and golden roasted garlic essence.',
    noteLeft: 'Heirloom Lotus & Enoki',
    noteRight: 'Balanced Mala Warmth',
    imageSrc: ASSETS.tastingAdTwo,
    accentTone: '#991B1B',
    objectPosition: 'center 35%',
  },
  {
    id: 'ad-midnight-supper',
    chapter: 'ACT III · 夜宴金扇',
    sealChar: '宴',
    kicker: 'Imperial Tasting Campaign · 03',
    title: 'Late-Night Pavilion Feast',
    subtitle: 'Crafted for unhurried dining under warm crimson silk.',
    description:
      'From our 8-seat chef counter to gilded private rooms, every bowl and 6-slot bento arrives piping hot beside chilled Uji matcha and rare oolong.',
    noteLeft: 'Counter & Private Rooms',
    noteRight: 'Served Until 23:00',
    imageSrc: ASSETS.tastingAdThree,
    accentTone: '#7F1D1D',
    objectPosition: 'center 20%',
  },
];

export const DISHES: DishItem[] = [
  {
    id: 'karaage',
    name: 'Crispy Karaage',
    jpName: '唐揚げ',
    receiptName: 'KARAAGE CHICKEN',
    priceUsd: 4.8,
    priceJpy: 580,
    priceInr: 410,
    imageSrc: '/src/assets/images/dish_karaage_1797065092188.webp',
    plateZoom: 1.15,
    compartmentZoom: 1.32,
    accentBg: '#3D2616',
    category: 'Hot Crispy',
    menuGroup: 'Signature',
    flavorNote: 'Ginger-soy thigh · Lemon',
    description: 'Double-fried chicken thigh marinated overnight in ginger, garlic, and aged shoyu with bright yuzu lemon.',
    kcal: 340,
  },
  {
    id: 'yakisoba',
    name: 'Street Yakisoba',
    jpName: '焼きそば',
    receiptName: 'YAKISOBA NOODLE',
    priceUsd: 4.2,
    priceJpy: 520,
    priceInr: 360,
    imageSrc: '/src/assets/images/dish_yakisoba_1797065091298.webp',
    plateZoom: 1.14,
    compartmentZoom: 1.32,
    accentBg: '#3A1F12',
    category: 'Teppan',
    menuGroup: 'Teppan',
    flavorNote: 'Wok noodles · Beni-shoga',
    description: 'Savory iron-griddle noodles seared with pork belly, crisp cabbage, pickled red ginger, and emerald aonori.',
    kcal: 390,
  },
  {
    id: 'gyoza',
    name: 'Pan-Fried Gyoza',
    jpName: '焼き餃子',
    receiptName: 'PAN-FRIED GYOZA',
    priceUsd: 3.9,
    priceJpy: 480,
    priceInr: 340,
    imageSrc: '/src/assets/images/dish_gyoza_1797065093260.webp',
    plateZoom: 1.14,
    compartmentZoom: 1.28,
    accentBg: '#432814',
    category: 'Teppan',
    menuGroup: 'Signature',
    flavorNote: 'Crispy skirt · Scallions',
    description: 'Lacy-skirted pork and nira chive dumplings finished with toasted sesame and black vinegar chili dip.',
    kcal: 280,
    spicy: true,
  },
  {
    id: 'edamame',
    name: 'Salted Edamame',
    jpName: '塩枝豆',
    receiptName: 'SALTED EDAMAME',
    priceUsd: 2.6,
    priceJpy: 320,
    priceInr: 220,
    imageSrc: '/src/assets/images/dish_edamame_1797065091988.webp',
    plateZoom: 1.1,
    compartmentZoom: 1.18,
    accentBg: '#1D331B',
    category: 'Fresh',
    menuGroup: 'Bento Sides',
    flavorNote: 'Steamed pods · Sea salt',
    description: 'Young green soybeans steamed al dente and showered with crisp Setouchi flaky sea salt crystals.',
    kcal: 120,
    vegetarian: true,
  },
  {
    id: 'kimchi',
    name: 'Spicy Kimchi',
    jpName: '白菜キムチ',
    receiptName: 'SPICY KIMCHI',
    priceUsd: 2.8,
    priceJpy: 350,
    priceInr: 240,
    imageSrc: '/src/assets/images/dish_kimchi_1797065093693.webp',
    plateZoom: 1.16,
    compartmentZoom: 1.35,
    accentBg: '#4B1611',
    category: 'Pickled Heat',
    menuGroup: 'Pickles',
    flavorNote: 'Napa chili · Sesame',
    description: 'Small-batch fermented napa cabbage coated in smoky chili glaze, garlic chives, and toasted white sesame.',
    kcal: 65,
    spicy: true,
    vegetarian: true,
  },
  {
    id: 'tamagoyaki',
    name: 'Tamagoyaki',
    jpName: '厚焼き玉子',
    receiptName: 'TAMAGOYAKI ROLL',
    priceUsd: 3.4,
    priceJpy: 420,
    priceInr: 290,
    imageSrc: '/src/assets/images/dish_tamagoyaki_1797065092396.webp',
    plateZoom: 1.16,
    compartmentZoom: 1.36,
    accentBg: '#473614',
    category: 'Sweet Savory',
    menuGroup: 'Bento Sides',
    flavorNote: 'Dashi omelet · Daikon',
    description: 'Velvety rolled omelet layered over copper pans with sweet kelp dashi and crowned with grated daikon.',
    kcal: 190,
    vegetarian: true,
  },
  {
    id: 'umeboshi-gohan',
    name: 'Umeboshi Gohan',
    jpName: '梅ご飯',
    receiptName: 'UMEBOSHI GOHAN',
    priceUsd: 2.5,
    priceJpy: 300,
    priceInr: 210,
    imageSrc: '/src/assets/images/dish_umeboshi_gohan_1797065911812.webp',
    plateZoom: 1.14,
    compartmentZoom: 1.28,
    accentBg: '#272320',
    category: 'Base Rice',
    menuGroup: 'Rice',
    flavorNote: 'Koshihikari · Sour plum',
    description: 'Freshly milled Koshihikari short-grain rice centered with pickled Wakayama sour plum and nori.',
    kcal: 260,
    vegetarian: true,
  },
  {
    id: 'takuan',
    name: 'Takuan Pickles',
    jpName: 'たくあん',
    receiptName: 'TAKUAN PICKLES',
    priceUsd: 2.2,
    priceJpy: 260,
    priceInr: 185,
    imageSrc: '/src/assets/images/dish_takuan_pickles_1797065914217.webp',
    plateZoom: 1.14,
    compartmentZoom: 1.3,
    accentBg: '#2E2A14',
    category: 'Pickled Crisp',
    menuGroup: 'Pickles',
    flavorNote: 'Golden radish · Shiso',
    description: 'Sun-dried golden daikon pickled in rice bran and layered over aromatic emerald shiso leaves.',
    kcal: 45,
    vegetarian: true,
  },
];

export const IMPERIAL_MENU_LEFT: ImperialMenuLine[] = [
  {
    id: 'imp-1',
    name: 'Crispy Ginger Karaage',
    jpName: '生姜鶏唐揚げ',
    detail: 'Double-fried thigh, yuzu kosho dip, shiso leaf',
    priceUsd: 4.8,
    priceJpy: 580,
    priceInr: 410,
    dishId: 'karaage',
  },
  {
    id: 'imp-2',
    name: 'Sichuan Mala Gyoza',
    jpName: '麻辣焼き餃子',
    detail: 'Crispy skirt dumplings, aged black vinegar & chili oil',
    priceUsd: 3.9,
    priceJpy: 480,
    priceInr: 340,
    dishId: 'gyoza',
    spicy: true,
  },
  {
    id: 'imp-3',
    name: 'Wok-Seared Yakisoba',
    jpName: '鉄板焼きそば',
    detail: 'Pork belly, charred cabbage, red beni-shoga ginger',
    priceUsd: 4.2,
    priceJpy: 520,
    priceInr: 360,
    dishId: 'yakisoba',
  },
  {
    id: 'imp-4',
    name: 'Copper-Pan Tamagoyaki',
    jpName: '銅鍋厚焼き玉子',
    detail: 'Layered dashi omelet, grated daikon, bonito mist',
    priceUsd: 3.4,
    priceJpy: 420,
    priceInr: 290,
    dishId: 'tamagoyaki',
  },
  {
    id: 'imp-5',
    name: 'Crimson Dan-Dan Noodles',
    jpName: '紅油担々麺',
    detail: 'Hand-pulled ribbons, sesame cream, toasted peanuts',
    priceUsd: 11.5,
    priceJpy: 1380,
    priceInr: 960,
    spicy: true,
  },
  {
    id: 'imp-6',
    name: 'Charred Miso Salmon',
    jpName: '炙り味噌鮭',
    detail: 'Torch-glazed Atlantic salmon, scallions, lime zest',
    priceUsd: 14.0,
    priceJpy: 1680,
    priceInr: 1180,
  },
];

export const IMPERIAL_MENU_RIGHT: ImperialMenuLine[] = [
  {
    id: 'imp-7',
    name: 'Umeboshi Koshihikari Rice',
    jpName: '梅干しご飯',
    detail: 'Steamed short-grain rice, sour plum, roasted sesame',
    priceUsd: 2.5,
    priceJpy: 300,
    priceInr: 210,
    dishId: 'umeboshi-gohan',
  },
  {
    id: 'imp-8',
    name: 'House Napa Kimchi',
    jpName: '自家製キムチ',
    detail: 'Chili-fermented cabbage, scallion threads, garlic',
    priceUsd: 2.8,
    priceJpy: 350,
    priceInr: 240,
    dishId: 'kimchi',
    spicy: true,
  },
  {
    id: 'imp-9',
    name: 'Setouchi Salted Edamame',
    jpName: '瀬戸内塩枝豆',
    detail: 'Warm steamed green soybean pods with flaky sea salt',
    priceUsd: 2.6,
    priceJpy: 320,
    priceInr: 220,
    dishId: 'edamame',
  },
  {
    id: 'imp-10',
    name: 'Golden Takuan Daikon',
    jpName: '黄金沢庵',
    detail: 'Crisp pickled radish fan over fresh green shiso',
    priceUsd: 2.2,
    priceJpy: 260,
    priceInr: 185,
    dishId: 'takuan',
  },
  {
    id: 'imp-11',
    name: 'Dragon Roll & Lotus Crisp',
    jpName: '龍巻蓮根',
    detail: 'Eel glaze, avocado, toasted sesame, lotus chip',
    priceUsd: 12.8,
    priceJpy: 1520,
    priceInr: 1080,
  },
  {
    id: 'imp-12',
    name: 'Smoked Duck Wonton Broth',
    jpName: '燻製鴨雲呑',
    detail: 'Clear dashi consommé, bok choy, aged Shaoxing aroma',
    priceUsd: 10.2,
    priceJpy: 1220,
    priceInr: 860,
  },
];

export const PAIRINGS: PairingItem[] = [
  {
    id: 'iced-matcha',
    name: 'Ceremonial Iced Matcha',
    jpName: '宇治抹茶',
    receiptName: 'ICED UJI MATCHA',
    priceUsd: 3.5,
    priceJpy: 420,
    priceInr: 295,
    note: 'Stone-ground Uji green tea over clear ice',
  },
  {
    id: 'yuzu-soda',
    name: 'Sparkling Yuzu Soda',
    jpName: 'ゆずソーダ',
    receiptName: 'YUZU SPARKLING',
    priceUsd: 3.2,
    priceJpy: 380,
    priceInr: 270,
    note: 'Crisp Kochi yuzu citrus spritz in glass bottle',
  },
  {
    id: 'miso-cup',
    name: 'Red Miso & Tofu Cup',
    jpName: '赤だし味噌汁',
    receiptName: 'RED MISO SOUP',
    priceUsd: 2.4,
    priceJpy: 290,
    priceInr: 200,
    note: 'Silken tofu, wakame seaweed, sliced scallions',
  },
];

export const BRANCHES: BranchInfo[] = [
  {
    id: 'shibuya',
    name: 'Shibuya Lantern Pavilion',
    jpName: '渋谷本館',
    address: '2-14-8 Dogenzaka, Shibuya-ku, Tokyo',
    hours: 'Daily · 11:00 – 23:00',
    phone: '+81 3-5489-0842',
    seating: 'Chef Counter (8 seats) · Main Hall',
  },
  {
    id: 'ginza',
    name: 'Ginza Lacquer Room',
    jpName: '銀座別邸',
    address: '6-9-4 Ginza, Chuo-ku, Tokyo',
    hours: 'Tue–Sun · 12:00 – 23:30',
    phone: '+81 3-6264-1198',
    seating: 'Private Dining Suites · Tea Bar',
  },
  {
    id: 'kyoto',
    name: 'Kyoto Garden Annex',
    jpName: '京都茶寮',
    address: '412 Shimokawaracho, Higashiyama, Kyoto',
    hours: 'Daily · 11:30 – 21:30',
    phone: '+81 75-525-0712',
    seating: 'Courtyard View · Bento Counter',
  },
];

export const DISH_MAP: Record<string, DishItem> = Object.fromEntries(
  DISHES.map((dish) => [dish.id, dish])
);

export const PAIRING_MAP: Record<string, PairingItem> = Object.fromEntries(
  PAIRINGS.map((p) => [p.id, p])
);

export type CurrencyCode = 'USD' | 'JPY' | 'INR';

export function formatMoney(
  usd: number,
  jpy: number,
  inr: number,
  currency: CurrencyCode
) {
  if (currency === 'USD') return `$${usd.toFixed(2)}`;
  if (currency === 'JPY') return `¥${Math.round(jpy).toLocaleString()}`;
  return `₹${Math.round(inr).toLocaleString()}`;
}

export interface BentoSlotMeta {
  index: number;
  label: string;
  shortCode: string;
  slotTag: string;
  promptTitle: string;
  promptBody: string;
  sizeClass: 'large' | 'small' | 'long';
}

export const BENTO_SLOTS: BentoSlotMeta[] = [
  {
    index: 0,
    label: '01 BED',
    shortCode: '01',
    slotTag: '01 BED',
    promptTitle: 'LAY THE BED',
    promptBody: 'Grab a main from the wooden tray to anchor slot 01 BED.',
    sizeClass: 'large',
  },
  {
    index: 1,
    label: '02 FRY',
    shortCode: '02',
    slotTag: '02 FRY',
    promptTitle: 'BRING THE CRUNCH',
    promptBody: 'Pack crisp karaage or savory yakisoba into slot 02 FRY.',
    sizeClass: 'large',
  },
  {
    index: 2,
    label: '03 SIZZLE',
    shortCode: '03',
    slotTag: '03 SIZZLE',
    promptTitle: 'BRING THE SIZZLE',
    promptBody: 'Grab one from the tray, drop it in the 03 SIZZLE slot.',
    sizeClass: 'small',
  },
  {
    index: 3,
    label: '04 FRESH',
    shortCode: '04',
    slotTag: '04 FRESH',
    promptTitle: 'CHILL THE CUP',
    promptBody: 'Cool down the porcelain dish in slot 04 FRESH.',
    sizeClass: 'small',
  },
  {
    index: 4,
    label: '05 SOUR',
    shortCode: '05',
    slotTag: '05 SOUR',
    promptTitle: 'ADD SOME ZING',
    promptBody: 'Drop pickles or kimchi heat into slot 05 SOUR.',
    sizeClass: 'small',
  },
  {
    index: 5,
    label: '06 TOPPER',
    shortCode: '06',
    slotTag: '06 TOPPER',
    promptTitle: 'FINISH THE CORNER',
    promptBody: 'One final side in 06 TOPPER before sealing the lid.',
    sizeClass: 'long',
  },
];

export type PackedSlot = {
  instanceId: string;
  dishId: string;
} | null;

export const INITIAL_SLOTS: PackedSlot[] = [
  { instanceId: 'init-0', dishId: 'yakisoba' },
  { instanceId: 'init-1', dishId: 'karaage' },
  null,
  null,
  null,
  null,
];
