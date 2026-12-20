// THis file is made with AI

const API_CONFIG = {
  useBackend: location.protocol.startsWith('http'),
  endpoint: '/api/detect',
  maxFileBytes: 5 * 1024 * 1024,
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
};

const diseases = {
  'tomato-late-blight': {
    id: 'tomato-late-blight',
    name: 'Tomato Late Blight',
    crop: 'Tomato',
    severity: 'High',
    confidenceBase: 89,
    keywords: ['tomato', 'late blight', 'water soaked', 'dark brown', 'black stem', 'white mold', 'rainy', 'humid', 'rotting', 'blight'],
    causes: [
      'Caused by the fungus-like organism Phytophthora infestans.',
      'Spreads rapidly in cool, wet, or humid weather (15–22°C).',
      'Moves by wind and rain splash from nearby tomato or potato crops.'
    ],
    symptoms: [
      'Large gray-green or dark brown water-soaked patches on leaf edges.',
      'Fine white fuzzy growth under leaves in morning dew.',
      'Dark sunken spots on fruits and soft brown stem lesions.'
    ],
    organicTreatment: [
      'Remove and destroy infected leaves and fruits immediately (do not compost).',
      'Spray copper-based organic fungicide or baking soda + mild soap mix every 7 days.',
      'Apply neem oil lightly in the evening to slow spread.'
    ],
    chemicalTreatment: [
      'Apply Mancozeb 75% WP (2.5 g per liter) as a protective spray.',
      'For active outbreaks, alternate with Metalaxyl + Mancozeb per label dosage.',
      'Observe the recommended pre-harvest waiting interval.'
    ],
    prevention: [
      'Space plants well so air dries leaves quickly after rain.',
      'Water at the soil base instead of wetting leaves.',
      'Rotate away from tomato and potato for 2–3 seasons.'
    ],
    productIds: ['p-dithane', 'p-blitox', 'p-ridomil', 'p-sprayer', 'p-nimbecidine']
  },
  'potato-early-blight': {
    id: 'potato-early-blight',
    name: 'Potato Early Blight',
    crop: 'Potato',
    severity: 'Medium',
    confidenceBase: 86,
    keywords: ['potato', 'early blight', 'target', 'concentric', 'rings', 'yellow halo', 'older leaves', 'lower leaves', 'brown spots'],
    causes: [
      'Caused by the fungus Alternaria solani.',
      'Survives in old crop debris and infected soil between seasons.',
      'Triggered by warm days, heavy dew, and nutrient stress.'
    ],
    symptoms: [
      'Round brown spots with concentric rings like a target board.',
      'Yellow halo around spots starting on older lower leaves.',
      'Leaves dry up early, lowering tuber size.'
    ],
    organicTreatment: [
      'Prune infected lower leaves and mulch soil to block splash.',
      'Spray neem oil or Trichoderma bio-fungicide every 7–10 days.',
      'Feed compost tea or balanced organic nutrients.'
    ],
    chemicalTreatment: [
      'Spray Chlorothalonil or Mancozeb 75% WP at first leaf rings.',
      'Rotate with Azoxystrobin if spots keep spreading.'
    ],
    prevention: [
      'Plant certified disease-free seed potatoes.',
      'Keep potassium and nitrogen balanced.',
      'Clear leftover potato vines after harvest.'
    ],
    productIds: ['p-dithane', 'p-kavach', 'p-trichoderma', 'p-potash', 'p-gloves']
  },
  'rice-blast': {
    id: 'rice-blast',
    name: 'Rice Blast',
    crop: 'Rice',
    severity: 'High',
    confidenceBase: 91,
    keywords: ['rice', 'paddy', 'dhan', 'blast', 'diamond', 'spindle', 'gray center', 'neck rot', 'white panicle', 'lesion'],
    causes: [
      'Caused by the fungus Magnaporthe oryzae.',
      'Favored by excess nitrogen fertilizer and cloudy humid days.',
      'Spreads fast via airborne spores across paddy fields.'
    ],
    symptoms: [
      'Diamond- or spindle-shaped spots with gray centers and brown borders.',
      'Spots merge and dry whole leaf blades to straw color.',
      'Dark rot at the panicle neck causing empty grain heads.'
    ],
    organicTreatment: [
      'Spray Pseudomonas fluorescens bio-control early in the morning.',
      'Drain excess standing water briefly if safe to lower humidity.',
      'Pause extra urea top-dressing until spotting slows.'
    ],
    chemicalTreatment: [
      'Spray Tricyclazole 75% WP (0.6 g per liter) at early spotting.',
      'Alternative: Isoprothiolane or Carbendazim per label directions.'
    ],
    prevention: [
      'Use locally recommended blast-tolerant rice varieties.',
      'Split nitrogen into smaller doses instead of one heavy dose.',
      'Avoid overly dense transplanting.'
    ],
    productIds: ['p-beam', 'p-pseudomonas', 'p-sprayer', 'p-potash']
  },
  'wheat-rust': {
    id: 'wheat-rust',
    name: 'Wheat Rust',
    crop: 'Wheat',
    severity: 'High',
    confidenceBase: 88,
    keywords: ['wheat', 'gahu', 'rust', 'orange', 'yellow stripe', 'powder', 'pustule', 'reddish', 'dusty', 'stripe'],
    causes: [
      'Caused by Puccinia rust fungi (yellow, brown, or stem rust).',
      'Spores travel long distances by wind during cool, damp weather.',
      'Volunteer wheat plants carry rust between seasons.'
    ],
    symptoms: [
      'Tiny orange, reddish-brown, or yellow powdery pustules on leaves.',
      'Powder rubs off on fingers when touched.',
      'Yellow stripes along leaf veins and shriveled grains.'
    ],
    organicTreatment: [
      'Remove volunteer wheat weeds around field edges.',
      'Apply wettable sulfur dust/spray on mild early infections.',
      'Maintain balanced soil moisture and compost.'
    ],
    chemicalTreatment: [
      'Spray Propiconazole 25% EC (1 ml per liter) when pustules appear on upper leaves.',
      'Tebuconazole is another effective triazole option.'
    ],
    prevention: [
      'Choose rust-resistant wheat varieties each season.',
      'Sow at recommended local planting dates.',
      'Scout weekly during cool morning dew.'
    ],
    productIds: ['p-tilt', 'p-thiovit', 'p-sprayer', 'p-potash']
  },
  'maize-leaf-blight': {
    id: 'maize-leaf-blight',
    name: 'Maize Leaf Blight',
    crop: 'Maize',
    severity: 'Medium',
    confidenceBase: 85,
    keywords: ['maize', 'corn', 'makai', 'cigar', 'long spot', 'tan', 'gray streak', 'blight', 'elongated'],
    causes: [
      'Caused by the fungus Exserohilum turcicum.',
      'Survives on old maize stalks left on soil surface.',
      'Develops in moderate temperatures (18–27°C) with dew or rain.'
    ],
    symptoms: [
      'Long cigar-shaped gray-green or tan lesions along the leaf.',
      'Starts on lower leaves and climbs toward the tassel.',
      'Dries foliage early and lowers cob weight.'
    ],
    organicTreatment: [
      'Bury or remove infected stalks after harvest.',
      'Apply Trichoderma or neem foliar spray at first signs.',
      'Support growth with compost or vermicompost.'
    ],
    chemicalTreatment: [
      'Apply Mancozeb or Azoxystrobin if lesions appear before silking.',
      'Follow label intervals and wear gloves and mask.'
    ],
    prevention: [
      'Rotate maize with beans, lentils, or soybeans.',
      'Use tolerant improved seed varieties.',
      'Avoid overcrowding so sunlight reaches lower leaves.'
    ],
    productIds: ['p-dithane', 'p-trichoderma', 'p-vermicompost', 'p-gloves']
  },
  'powdery-mildew': {
    id: 'powdery-mildew',
    name: 'Powdery Mildew',
    crop: 'Cucumber / Squash / Pea',
    severity: 'Low',
    confidenceBase: 87,
    keywords: ['white', 'powder', 'powdery', 'mildew', 'flour', 'chalky', 'dust', 'cucumber', 'squash', 'pumpkin', 'pea', 'fuzzy'],
    causes: [
      'Caused by powdery mildew fungi thriving on dry leaf surfaces.',
      'Spread easily by wind in shady, crowded canopies.',
      'Can grow even without heavy rainfall.'
    ],
    symptoms: [
      'White flour-like powdery spots on upper leaves and stems.',
      'Leaves turn yellow, curl upward, and dry out.',
      'Slowed growth and fewer fruits.'
    ],
    organicTreatment: [
      'Spray diluted milk (1:9 with water) in morning sunlight.',
      'Apply wettable sulfur or cold-pressed neem oil weekly.',
      'Prune crowded leaves for airflow.'
    ],
    chemicalTreatment: [
      'Use Hexaconazole or Sulfur 80% WDG per label.',
      'Avoid sulfur during very hot afternoons (above 32°C).'
    ],
    prevention: [
      'Give vines good spacing on trellises.',
      'Avoid excess nitrogen fertilizer.',
      'Inspect shaded leaves weekly.'
    ],
    productIds: ['p-thiovit', 'p-nimbecidine', 'p-blitox', 'p-shears']
  },
  'chilli-leaf-curl': {
    id: 'chilli-leaf-curl',
    name: 'Chilli Leaf Curl',
    crop: 'Chilli / Pepper',
    severity: 'High',
    confidenceBase: 84,
    keywords: ['chilli', 'chili', 'pepper', 'khursani', 'curl', 'curling', 'wrinkled', 'stunted', 'whitefly', 'yellow leaf', 'twisted'],
    causes: [
      'Viral infection spread by whiteflies, thrips, and mites.',
      'Warm dry weather accelerates sucking-insect buildup.',
      'Nearby weeds can host the virus.'
    ],
    symptoms: [
      'Leaves curl into small, wrinkled, brittle cups.',
      'Yellowing between veins and stunted shoots.',
      'Flower drop and small deformed fruits.'
    ],
    organicTreatment: [
      'Hang yellow sticky traps to catch whiteflies.',
      'Spray neem oil + mild soap under leaves every 5–7 days.',
      'Remove badly infected plants early to protect the rest.'
    ],
    chemicalTreatment: [
      'Control vectors with Imidacloprid 17.8% SL or Acetamiprid per label.',
      'Use a miticide if mites are present underneath leaves.'
    ],
    prevention: [
      'Raise seedlings under fine insect-proof netting.',
      'Clear host weeds around field borders.',
      'Plant marigold borders to attract helpful insects.'
    ],
    productIds: ['p-nimbecidine', 'p-confidor', 'p-traps', 'p-gloves']
  },
  'citrus-canker': {
    id: 'citrus-canker',
    name: 'Citrus Canker',
    crop: 'Citrus / Orange / Lemon',
    severity: 'Medium',
    confidenceBase: 83,
    keywords: ['citrus', 'lemon', 'orange', 'lime', 'suntala', 'canker', 'scab', 'raised', 'corky', 'halo', 'fruit spot'],
    causes: [
      'Caused by the bacterium Xanthomonas citri.',
      'Enters through wounds, thorns, or leaf-miner tunnels.',
      'Spreads during windy rainstorms and wet pruning.'
    ],
    symptoms: [
      'Raised corky brown scabs with yellow halos on leaves and fruit.',
      'Rough crater-like spots on fruit skin.',
      'Early leaf and fruit drop in severe weather.'
    ],
    organicTreatment: [
      'Prune infected twigs in dry weather; disinfect shears between cuts.',
      'Apply copper oxychloride or Bordeaux paste to protect new growth.',
      'Control leaf miners with neem oil.'
    ],
    chemicalTreatment: [
      'Spray Copper Oxychloride 50% WP before monsoon rains.',
      'Ask a local agriculture officer before using bactericides.'
    ],
    prevention: [
      'Plant windbreaks around orchards.',
      'Never prune when leaves are wet.',
      'Buy disease-free nursery saplings.'
    ],
    productIds: ['p-blitox', 'p-nimbecidine', 'p-shears', 'p-vermicompost']
  }
};

const products = [
  { id: 'p-dithane', name: 'Dithane M-45', maker: 'Corteva Agriscience', active: 'Mancozeb 75% WP', category: 'Fungicide', treats: ['tomato-late-blight', 'potato-early-blight', 'maize-leaf-blight'] },
  { id: 'p-ridomil', name: 'Ridomil Gold MZ 68 WG', maker: 'Syngenta', active: 'Metalaxyl-M 4% + Mancozeb 64%', category: 'Fungicide', treats: ['tomato-late-blight', 'potato-early-blight'], official: 'https://www.syngenta-us.com/fungicides/ridomil-gold-mz-wg' },
  { id: 'p-blitox', name: 'Blitox 50', maker: 'Rallis India', active: 'Copper oxychloride 50% WP', category: 'Fungicide', treats: ['tomato-late-blight', 'powdery-mildew', 'citrus-canker'] },
  { id: 'p-kavach', name: 'Kavach', maker: 'Syngenta', active: 'Chlorothalonil 75% WP', category: 'Fungicide', treats: ['potato-early-blight'] },
  { id: 'p-beam', name: 'Beam 75 WP', maker: 'Corteva / Dow', active: 'Tricyclazole 75% WP', category: 'Fungicide', treats: ['rice-blast'] },
  { id: 'p-tilt', name: 'Tilt 25 EC', maker: 'Syngenta', active: 'Propiconazole 25% EC', category: 'Fungicide', treats: ['wheat-rust'] },
  { id: 'p-thiovit', name: 'Thiovit Jet', maker: 'Syngenta', active: 'Wettable sulphur 80% WG', category: 'Organic', treats: ['powdery-mildew', 'wheat-rust'] },
  { id: 'p-confidor', name: 'Confidor', maker: 'Bayer', active: 'Imidacloprid 17.8% SL', category: 'Pesticide', treats: ['chilli-leaf-curl'] },
  { id: 'p-nimbecidine', name: 'Nimbecidine', maker: 'T. Stanes', active: 'Neem oil / azadirachtin', category: 'Organic', treats: ['tomato-late-blight', 'powdery-mildew', 'chilli-leaf-curl', 'citrus-canker'] },
  { id: 'p-trichoderma', name: 'Trichoderma viride', maker: 'Bio-fungicide (many makers)', active: 'Trichoderma viride', category: 'Organic', treats: ['potato-early-blight', 'maize-leaf-blight'] },
  { id: 'p-pseudomonas', name: 'Pseudomonas fluorescens', maker: 'Bio-control (many makers)', active: 'Pseudomonas fluorescens', category: 'Organic', treats: ['rice-blast'] },
  { id: 'p-potash', name: 'Muriate of Potash (MOP)', maker: 'Fertilizer (generic)', active: 'Potassium chloride 60% K2O', category: 'Fertilizer', treats: ['potato-early-blight', 'rice-blast', 'wheat-rust'] },
  { id: 'p-vermicompost', name: 'Vermicompost', maker: 'Organic fertilizer (generic)', active: 'Composted organic matter', category: 'Fertilizer', treats: ['maize-leaf-blight', 'citrus-canker'] },
  { id: 'p-sprayer', name: 'Knapsack sprayer (16 L)', maker: 'Tool (generic)', active: 'Hand-pump sprayer', category: 'Tools', treats: ['tomato-late-blight', 'rice-blast', 'wheat-rust'] },
  { id: 'p-traps', name: 'Yellow sticky traps', maker: 'Tool (generic)', active: 'Whitefly and thrips traps', category: 'Tools', treats: ['chilli-leaf-curl'] },
  { id: 'p-shears', name: 'Pruning shears', maker: 'Tool (generic)', active: 'Bypass secateurs', category: 'Tools', treats: ['powdery-mildew', 'citrus-canker'] },
  { id: 'p-gloves', name: 'Nitrile gloves', maker: 'Safety (generic)', active: 'Chemical-resistant gloves', category: 'Tools', treats: ['potato-early-blight', 'maize-leaf-blight', 'chilli-leaf-curl'] }
];

const farmingTips = [
  { title: 'Water at the roots, not the leaves', body: 'Wet leaves overnight invite fungal diseases like blight and mildew. Water early near the soil base.' },
  { title: 'Rotate crops every season', body: 'Avoid planting tomato and potato in the same soil back-to-back. Beans or lentils help reset soil health.' },
  { title: 'Check the underside of leaves', body: 'Whiteflies, eggs, and fuzzy mold often hide beneath leaves before showing up on top.' },
  { title: 'Clean pruning tools', body: 'Wipe shears with soapy water after cutting sick branches so germs do not spread.' },
  { title: 'Pause heavy urea in humid weeks', body: 'Too much nitrogen creates soft leaves that attract rice blast and pests.' },
  { title: 'Spray in cool evening air', body: 'Avoid midday sun and strong wind. Always wear gloves and follow the label dosage.' }
];

const i18n = {
  en: {
    brandSub: 'Crop Health Companion',
    navDashboard: 'Main Dashboard',
    navScanner: 'Scanner',
      navWholesale: 'Wholesale Prices',
    navMarket: 'Market Place',
    navAbout: 'About',
    navContact: 'Contact / Help',
    heroPill: 'Smart Help for Every Field',
    heroTitle: 'Spot crop disease early. Protect your harvest.',
    heroDesc: 'Upload a sick leaf photo, get clear treatment steps in seconds, and find the right medicine right away.',
    heroCta: 'Scan a plant',
    heroAlt: 'Open Market Place',
    step1Title: 'Upload photo',
    step1Desc: 'Snap a clear leaf photo and add a short note if you want.',
    step2Title: 'Get diagnosis',
    step2Desc: 'See the disease, severity, causes, and symptoms.',
    step3Title: 'Buy or treat',
    step3Desc: 'Follow organic or chemical steps and shop matching items.',
    statCrops: 'Crops supported',
    statDiseases: 'Diseases covered',
    statProducts: 'Products available',
    statScans: 'Saved scans',
    recentTitle: 'Recent scans',
    tipPill: 'Tip of the day',
    footerTagline: 'Simple crop disease checks and trusted treatment guidance for farmers.',
    scannerTitle: 'Plant Disease Scanner',
    scannerDesc: 'Upload a leaf photo, pick the crop, and add a note if you can.',
    detectBtn: 'Ask Gemini for disease',
    findMedicine: 'Find medicine in Market Place',
    saveScan: 'Save to my scans',
    marketTitle: 'Market Place',
    marketDesc: 'Real crop-protection products matched to common crop diseases.',
    aboutTitle: 'About KhetSathi',
    contactTitle: 'Contact & Help'
  },
  ne: {
    brandSub: 'बाली स्वास्थ्य साथी',
    navDashboard: 'मुख्य ड्यासबोर्ड',
    navScanner: 'स्क्यानर',
      navWholesale: 'Wholesale Prices',
    navMarket: 'बजार (Market)',
    navAbout: 'हाम्रो बारेमा',
    navContact: 'सम्पर्क / सहयोग',
    heroPill: 'हरेक खेतको लागि स्मार्ट सहयोग',
    heroTitle: 'बालीको रोग छिट्टै चिन्नुहोस्। बाली जोगाउनुहोस्।',
    heroDesc: 'बिरामी पातको फोटो अपलोड गर्नुहोस्, कारण र उपचार तुरुन्तै हेर्नुहोस्, र उपयुक्त औषधि खोज्नुहोस्।',
    heroCta: 'बिरुवा स्क्यान गर्नुहोस्',
    heroAlt: 'बजार हेर्नुहोस्',
    step1Title: 'फोटो अपलोड गर्नुहोस्',
    step1Desc: 'बिरामी पातको सफा फोटो खिच्नुहोस् र छोटो विवरण थप्नुहोस्।',
    step2Title: 'रोग पत्ता लगाउनुहोस्',
    step2Desc: 'रोग, गम्भीरता, कारण र लक्षणहरू सरल भाषामा हेर्नुहोस्।',
    step3Title: 'उपचार वा औषधि छान्नुहोस्',
    step3Desc: 'जैविक वा रासायनिक उपचार अपनाउनुहोस् र औषधि खोज्नुहोस्।',
    statCrops: 'समर्थित बालीहरू',
    statDiseases: 'समेटिएका रोगहरू',
    statProducts: 'उपलब्ध सामग्रीहरू',
    statScans: 'सेभ गरिएका स्क्यान',
    recentTitle: 'हालका स्क्यानहरू',
    tipPill: 'आजको सुझाव',
    footerTagline: 'साना किसानहरूको लागि सरल बाली रोग पहिचान र भरपर्दो उपचार मार्गदर्शन।',
    scannerTitle: 'बिरुवा रोग स्क्यानर',
    scannerDesc: 'पातको स्पष्ट फोटो अपलोड गर्नुहोस् र लक्षण लेखी तुरुन्त नतिजा पाउनुहोस्।',
    detectBtn: 'रोग पत्ता लगाउनुहोस्',
    findMedicine: 'बजारमा औषधि खोज्नुहोस्',
    saveScan: 'मेरो स्क्यानमा सेभ गर्नुहोस्',
    marketTitle: 'बजार (Market Place)',
    marketDesc: 'फंगीसाइड, जैविक स्प्रे, मल र औजारहरू रोग अनुसार छान्नुहोस्।',
    aboutTitle: 'खेतसाथी बारेमा',
    contactTitle: 'सम्पर्क / सहयोग'
  }
};

const KEYS = {
  scans: 'khetsathi_recent_scans_v1',
  cart: 'khetsathi_cart_v1',
  lang: 'khetsathi_lang_v1'
};

const loadJSON = (k, fb) => {
  try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; }
  catch { return fb; }
};

const saveJSON = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
};

const state = {
  page: document.body.dataset.page || 'dashboard',
  lang: loadJSON(KEYS.lang, 'en'),
  scans: loadJSON(KEYS.scans, []),
  cart: loadJSON(KEYS.cart, {}),
  tipIndex: new Date().getDate() % farmingTips.length,
  selectedFile: null,
  selectedDataUrl: '',
  selectedSampleId: '',
  lastDiagnosis: null,
  activeCat: 'All',
  activeDisease: '',
  search: ''
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const esc = (s) => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2500);
}

function getCartCount() {
  return Object.values(state.cart).reduce((a, b) => a + b, 0);
}

function getCropsCount() {
  const set = new Set();
  Object.values(diseases).forEach((d) => d.crop.split('/').forEach((c) => set.add(c.trim())));
  return set.size;
}

const LOGO_SVG = `
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
  </svg>`;

function renderShell() {
  const navItems = [
    { id: 'dashboard', href: 'index.html', key: 'navDashboard', icon: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>' },
    { id: 'scanner', href: 'scanner.html', key: 'navScanner', icon: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/>' },
    { id: 'market', href: 'market.html', key: 'navWholesale', icon: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>' },
    { id: 'marketplace', href: 'marketplace.html', key: 'navMarket', icon: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
    { id: 'about', href: 'about.html', key: 'navAbout', icon: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>' },
    { id: 'contact', href: 'contact.html', key: 'navContact', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' }
  ];

  const shellRoot = $('#app-chrome');
  if (shellRoot) {
    shellRoot.innerHTML = `
      <header class="mobile-topbar">
        <a href="index.html" class="mobile-brand">
          <span class="brand-mark" style="width:32px;height:32px;border-radius:9px;">${LOGO_SVG}</span>
          <span>KhetSathi</span>
        </a>
        <div class="mobile-actions">
          <button type="button" class="icon-btn" id="menu-btn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="sidebar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>
      </header>

      <div class="backdrop" id="menu-backdrop" aria-hidden="true"></div>

      <aside class="sidebar" id="sidebar" aria-label="Main navigation">
        <a href="index.html" class="brand">
          <span class="brand-mark">${LOGO_SVG}</span>
          <span>
            <span class="brand-name">KhetSathi</span>
            <span class="brand-sub" data-i18n="brandSub">Crop Health Companion</span>
          </span>
        </a>

        <nav aria-label="Pages">
          <ul class="nav-list">
            ${navItems.map((n) => `
              <li>
                <a href="${n.href}" class="nav-link ${state.page === n.id ? 'is-active' : ''}" ${state.page === n.id ? 'aria-current="page"' : ''}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n.icon}</svg>
                  <span data-i18n="${n.key}">${i18n.en[n.key]}</span>
                </a>
              </li>`).join('')}
          </ul>
        </nav>

        <div class="sidebar-bottom">
          <div class="lang-toggle" role="group" aria-label="Language toggle">
            <button type="button" class="lang-btn" id="lang-en">English</button>
            <button type="button" class="lang-btn" id="lang-ne">नेपाली</button>
          </div>
          <div class="status-line">
            <span class="status-dot" aria-hidden="true"></span>
            <span>${API_CONFIG.useBackend ? 'Backend API enabled' : 'Demo mode (offline ready)'}</span>
          </div>
        </div>
      </aside>`;
  }

  if (!$('#toast')) {
    document.body.insertAdjacentHTML('beforeend', '<div class="toast" id="toast" role="status" aria-live="polite"></div>');
  }

  const closeMenu = () => {
    $('#sidebar')?.classList.remove('is-open');
    $('#menu-backdrop')?.classList.remove('is-open');
    $('#menu-btn')?.setAttribute('aria-expanded', 'false');
  };

  $('#menu-btn')?.addEventListener('click', () => {
    $('#sidebar').classList.add('is-open');
    $('#menu-backdrop').classList.add('is-open');
    $('#menu-btn').setAttribute('aria-expanded', 'true');
  });
  $('#menu-backdrop')?.addEventListener('click', closeMenu);
  $('#lang-en')?.addEventListener('click', () => applyLang('en'));
  $('#lang-ne')?.addEventListener('click', () => applyLang('ne'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  applyLang(state.lang);
  updateCartBadges();
}

function applyLang(lang) {
  state.lang = i18n[lang] ? lang : 'en';
  saveJSON(KEYS.lang, state.lang);
  document.documentElement.lang = state.lang;
  $$('[data-i18n]').forEach((el) => {
    const val = i18n[state.lang][el.dataset.i18n];
    if (val) el.textContent = val;
  });
  $('#lang-en')?.classList.toggle('is-active', state.lang === 'en');
  $('#lang-ne')?.classList.toggle('is-active', state.lang === 'ne');
}

function updateCartBadges() {
  const c = getCartCount();
  const s = $('#sidebar-cart-badge');
  const m = $('#market-cart-count');
  if (s) s.textContent = c;
  if (m) m.textContent = c;
}

function initDashboard() {
  $('#stat-crops').textContent = getCropsCount() + '+';
  $('#stat-diseases').textContent = Object.keys(diseases).length;
  $('#stat-products').textContent = products.length;
  $('#stat-scans').textContent = state.scans.length;

  const renderTip = () => {
    const t = farmingTips[state.tipIndex % farmingTips.length];
    $('#tip-title').textContent = t.title;
    $('#tip-body').textContent = t.body;
    $('#tip-count').textContent = `Tip ${(state.tipIndex % farmingTips.length) + 1} / ${farmingTips.length}`;
  };
  renderTip();
  $('#next-tip-btn').addEventListener('click', () => { state.tipIndex++; renderTip(); });

  const renderScans = () => {
    const box = $('#recent-scans');
    const clearBtn = $('#clear-scans-btn');
    if (!state.scans.length) {
      clearBtn.hidden = true;
      box.innerHTML = `
        <div class="empty-state">
          <strong>No saved scans yet</strong>
          <span>Scan a leaf and save it to keep track here.</span>
          <div style="margin-top:12px;"><a href="scanner.html" class="btn btn-primary btn-sm">Scan a plant</a></div>
        </div>`;
      return;
    }
    clearBtn.hidden = false;
    box.innerHTML = state.scans.slice(0, 5).map((s) => {
      const sev = s.severity === 'High' ? 'badge-high' : s.severity === 'Medium' ? 'badge-medium' : 'badge-low';
      const thumb = s.thumb
        ? `<img src="${s.thumb}" alt="${esc(s.diseaseName)}" class="recent-thumb" />`
        : `<span class="recent-thumb" aria-hidden="true">${LOGO_SVG}</span>`;
      return `
        <div class="recent-item">
          <div class="recent-left">
            ${thumb}
            <div class="recent-meta">
              <strong>${esc(s.diseaseName)}</strong>
              <span>${esc(s.crop)} · ${esc(s.date)} · ${s.confidence}%</span>
            </div>
          </div>
          <div class="recent-right">
            <span class="badge ${sev}">${esc(s.severity)}</span>
            <a href="marketplace.html?disease=${encodeURIComponent(s.diseaseId)}" class="btn btn-secondary btn-sm">Treat</a>
          </div>
        </div>`;
    }).join('');
  };
  renderScans();

  $('#clear-scans-btn').addEventListener('click', () => {
    state.scans = [];
    saveJSON(KEYS.scans, state.scans);
    $('#stat-scans').textContent = '0';
    renderScans();
    toast('Recent scans cleared.');
  });
}

const CROP_KEYS = {
  tomato: ['tomato'], potato: ['potato'], rice: ['rice', 'paddy', 'dhan'], wheat: ['wheat', 'gahu'],
  maize: ['maize', 'corn', 'makai'], cucumber: ['cucumber', 'squash', 'pumpkin', 'pea', 'gourd'],
  chilli: ['chilli', 'chili', 'pepper', 'khursani'], citrus: ['citrus', 'lemon', 'orange', 'lime', 'suntala']
};
const CROP_DISEASE = {
  tomato: 'tomato-late-blight', potato: 'potato-early-blight', rice: 'rice-blast', wheat: 'wheat-rust',
  maize: 'maize-leaf-blight', cucumber: 'powdery-mildew', chilli: 'chilli-leaf-curl', citrus: 'citrus-canker'
};
const NO_DISEASE = {
  id: '', name: 'No clear disease detected', crop: 'Leaf', severity: 'None',
  causes: ['The photo shows few or no diseased areas.'],
  symptoms: ['Leaf colour looks mostly healthy.'],
  organicTreatment: ['No treatment needed. Keep watching the plant every few days.'],
  chemicalTreatment: ['Do not spray if there are no symptoms.'],
  prevention: ['Water at the soil base.', 'Keep plants spaced for airflow.', 'Scan again if spots or curling appear.']
};

function prepareImage(dataUrl) {
  return new Promise((resolve) => {
    if (!dataUrl) return resolve({ blob: null });
    const img = new Image();
    img.onerror = () => resolve({ blob: null });
    img.onload = () => {
      const k = Math.min(1, 1024 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((blob) => resolve({ blob }), 'image/jpeg', 0.85);
    };
    img.src = dataUrl;
  });
}

function mapBackendResult(data) {
  const conf = Math.max(1, Math.min(99, Math.round(Number(data.confidence) || 75)));
  const source = data.source || 'Gemini AI';
  const note = String(data.note || '');
  const sources = Array.isArray(data.sources) ? data.sources : [];

  if (data.healthy) {
    return { disease: NO_DISEASE, confidence: conf, source, note, sources };
  }
  if (data.diseaseId && diseases[data.diseaseId]) {
    return { disease: diseases[data.diseaseId], confidence: conf, source, note, sources };
  }
  if (data.custom && data.custom.name) {
    const c = data.custom;
    const arr = (x) => (Array.isArray(x) && x.length ? x.map(String) : ['Consult a local agriculture officer.']);
    const matchedId = c.id && diseases[c.id] ? c.id : '';
    return {
      disease: {
        id: matchedId,
        name: String(c.name),
        crop: String(c.crop || 'Crop'),
        severity: ['Low', 'Medium', 'High'].includes(c.severity) ? c.severity : 'Medium',
        causes: arr(c.causes),
        symptoms: arr(c.symptoms),
        organicTreatment: arr(c.organicTreatment),
        chemicalTreatment: arr(c.chemicalTreatment),
        prevention: arr(c.prevention)
      },
      confidence: conf,
      source,
      note,
      sources
    };
  }
  return null;
}

function fallbackLocalDiagnosis(text, cropKey) {
  const hay = `${text || ''} ${cropKey || ''}`.toLowerCase();
  const scored = Object.values(diseases).map((d) => {
    const kw = d.keywords.reduce((s, k) => s + (hay.includes(k) ? (k.includes(' ') ? 3 : 2) : 0), 0);
    return { d, kw };
  }).sort((x, y) => y.kw - x.kw);

  if (scored[0].kw > 0) {
    const d = scored[0].d;
    return {
      disease: d,
      confidence: Math.min(82, 55 + scored[0].kw * 4),
      source: 'Local symptom match',
      note: 'Backend detector unavailable; matched from your crop/symptom notes.'
    };
  }
  const mappedId = CROP_DISEASE[cropKey];
  if (mappedId && diseases[mappedId]) {
    const d = diseases[mappedId];
    return {
      disease: d,
      confidence: 65,
      source: 'Crop guide match',
      note: 'Showing the most common disease for your selected crop.'
    };
  }
  return null;
}

async function detectDisease(text, cropKey) {
  if (state.selectedSampleId && diseases[state.selectedSampleId] && !text && !cropKey) {
    await new Promise((r) => setTimeout(r, 450));
    const d = diseases[state.selectedSampleId];
    return {
      disease: d,
      confidence: d.confidenceBase,
      source: 'Demo sample',
      note: 'Demo leaf preview — upload a real leaf photo for live detector results.'
    };
  }

  const { blob } = await prepareImage(state.selectedDataUrl);

  if (API_CONFIG.useBackend) {
    try {
      const fd = new FormData();
      if (blob) fd.append('image', blob, state.selectedFile?.name || 'leaf.jpg');
      fd.append('description', text || '');
      fd.append('crop', cropKey || '');

      const res = await fetch(API_CONFIG.endpoint, { method: 'POST', body: fd });
      const payload = await res.json().catch(() => ({}));
      if (res.ok) {
        const mapped = mapBackendResult(payload);
        if (mapped) return mapped;
      }
      if (res.status === 400 || res.status === 413 || res.status === 502 || (blob && res.status === 422)) {
        return { error: payload.error || 'Could not process the scan request.' };
      }
    } catch (err) {
      console.warn('Backend detection fallback:', err.message);
    }
  }

  const local = fallbackLocalDiagnosis(text, cropKey);
  if (local) return local;

  return {
    error: 'Start the Flask backend (python app.py) with your Gemini API key set, or select a crop / symptom note.'
  };
}

function makeSampleLeaf(sampleId) {
  const c = document.createElement('canvas');
  c.width = 520; c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#E9EEE6'; ctx.fillRect(0, 0, 520, 320);
  ctx.save();
  ctx.translate(260, 160); ctx.rotate(-0.2);
  ctx.fillStyle = sampleId === 'rice-blast' ? '#5E8A68' : '#4E7D5C';
  ctx.beginPath();
  if (sampleId === 'rice-blast') {
    ctx.moveTo(-190, 8); ctx.quadraticCurveTo(0, -48, 195, -6); ctx.quadraticCurveTo(0, 48, -190, 8);
  } else {
    ctx.moveTo(-160, 0); ctx.quadraticCurveTo(-20, -116, 165, -8); ctx.quadraticCurveTo(10, 116, -160, 0);
  }
  ctx.fill();
  ctx.strokeStyle = '#9BB8A2'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-155, 2); ctx.lineTo(155, -5); ctx.stroke();

  if (sampleId === 'tomato-late-blight') {
    ctx.fillStyle = 'rgba(72,56,38,0.85)';
    ctx.beginPath(); ctx.ellipse(-40, -28, 38, 24, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(58, 20, 42, 26, -0.2, 0, Math.PI * 2); ctx.fill();
  } else if (sampleId === 'potato-early-blight') {
    [[-50, -15], [35, 18], [85, -24]].forEach(([x, y]) => {
      ctx.fillStyle = '#E0B956'; ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5D4026'; ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
    });
  } else if (sampleId === 'rice-blast') {
    [[-70, -4], [15, 6], [95, -5]].forEach(([x, y]) => {
      ctx.fillStyle = '#4E3722'; ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x, y - 11); ctx.lineTo(x + 24, y); ctx.lineTo(x, y + 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#D9D3C7'; ctx.beginPath(); ctx.ellipse(x, y, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    });
  } else {
    [[-65, -20, 26], [-8, 12, 34], [54, -14, 28], [92, 18, 22]].forEach(([x, y, r]) => {
      ctx.fillStyle = 'rgba(248,250,247,0.88)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
  }
  ctx.restore();
  ctx.fillStyle = '#354F52'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SAMPLE: ' + diseases[sampleId].crop.toUpperCase(), 20, 298);
  return c.toDataURL('image/png');
}

function initScanner() {
  const st = $('#ai-status');
  if (st) {
    if (API_CONFIG.useBackend) {
      fetch('/api/health')
        .then((r) => r.json())
        .then((h) => {
          if (h.gemini) {
            st.textContent = `Gemini AI ready (${h.gemini_model || 'gemini-4-hydrogen'}) — take or upload a leaf photo to diagnose.`;
          } else if (h.ai) {
            st.textContent = 'Backend ready (Kindwise Crop.health enabled).';
          } else {
            st.textContent = 'Gemini API key placeholder active. Paste your key in app.py (or set GEMINI_API_KEY) for live photo diagnosis.';
          }
        })
        .catch(() => {
          st.textContent = 'Backend not reachable; using crop/symptom matching.';
        });
    } else {
      st.textContent = 'Offline demo mode: pick a sample leaf, crop, or symptom note.';
    }
  }

  const dropzone = $('#dropzone');
  const fileInput = $('#file-input');
  const camInput = $('#camera-input');
  const errEl = $('#upload-error');
  const cameraWrap = $('#camera-wrap');
  const cameraVideo = $('#camera-video');
  let cameraStream = null;

  const setErr = (m) => {
    if (!errEl) return;
    errEl.textContent = m;
    errEl.classList.toggle('is-visible', !!m);
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    if (cameraVideo) cameraVideo.srcObject = null;
    cameraWrap?.classList.remove('is-visible');
  };

  const openCamera = async () => {
    setErr('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      camInput?.click();
      return;
    }
    try {
      stopCamera();
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      if (cameraVideo) {
        cameraVideo.srcObject = cameraStream;
        await cameraVideo.play().catch(() => {});
      }
      cameraWrap?.classList.add('is-visible');
      cameraWrap?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      console.warn('Camera access unavailable, falling back to file capture:', err);
      stopCamera();
      camInput?.click();
    }
  };

  const setPreview = (url, name) => {
    stopCamera();
    state.selectedDataUrl = url;
    $('#preview-img').src = url;
    $('#preview-name').textContent = name;
    $('#preview-wrap').classList.add('is-visible');
    setErr('');
  };

  const capturePhoto = () => {
    if (!cameraVideo || !cameraVideo.videoWidth || !cameraVideo.videoHeight) {
      setErr('Camera is still starting. Wait a moment and try capturing again.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = cameraVideo.videoWidth;
    canvas.height = cameraVideo.videoHeight;
    canvas.getContext('2d').drawImage(cameraVideo, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    state.selectedSampleId = '';
    $$('[data-sample]').forEach((c) => c.classList.remove('is-active'));
    canvas.toBlob((blob) => {
      state.selectedFile = blob
        ? new File([blob], 'camera-leaf.jpg', { type: 'image/jpeg' })
        : null;
      setPreview(dataUrl, 'camera-leaf.jpg');
    }, 'image/jpeg', 0.9);
  };

  const handleFile = (file) => {
    if (!file) return;
    if (!API_CONFIG.allowedTypes.includes(file.type)) {
      setErr('Please pick a JPG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > API_CONFIG.maxFileBytes) {
      setErr('Image must be 5 MB or smaller.');
      return;
    }
    state.selectedFile = file;
    state.selectedSampleId = '';
    $$('[data-sample]').forEach((c) => c.classList.remove('is-active'));
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result, file.name);
    reader.readAsDataURL(file);
  };

  $('#choose-btn')?.addEventListener('click', (e) => { e.stopPropagation(); stopCamera(); fileInput?.click(); });
  $('#camera-btn')?.addEventListener('click', (e) => { e.stopPropagation(); openCamera(); });
  $('#capture-btn')?.addEventListener('click', capturePhoto);
  $('#close-camera-btn')?.addEventListener('click', stopCamera);
  window.addEventListener('beforeunload', stopCamera);
  dropzone?.addEventListener('click', () => fileInput?.click());
  dropzone?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput?.click(); }
  });
  ['dragenter', 'dragover'].forEach((ev) => dropzone?.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add('is-dragover'); }));
  ['dragleave', 'drop'].forEach((ev) => dropzone?.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove('is-dragover'); }));
  dropzone?.addEventListener('drop', (e) => handleFile(e.dataTransfer?.files?.[0]));
  fileInput?.addEventListener('change', (e) => handleFile(e.target.files?.[0]));
  camInput?.addEventListener('change', (e) => handleFile(e.target.files?.[0]));

  $('#remove-btn')?.addEventListener('click', () => {
    state.selectedFile = null;
    state.selectedDataUrl = '';
    state.selectedSampleId = '';
    if (fileInput) fileInput.value = '';
    if (camInput) camInput.value = '';
    $('#preview-wrap')?.classList.remove('is-visible');
    $('#preview-img')?.removeAttribute('src');
    $$('[data-sample]').forEach((c) => c.classList.remove('is-active'));
    setErr('');
  });

  $$('[data-sample]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.sample;
      if (!diseases[id]) return;
      state.selectedSampleId = id;
      state.selectedFile = null;
      $$('[data-sample]').forEach((c) => c.classList.toggle('is-active', c === btn));
      setPreview(makeSampleLeaf(id), diseases[id].crop + '-sample.png');
    });
  });

  $('#detect-btn')?.addEventListener('click', async () => {
    const text = ($('#symptom-input')?.value || '').trim();
    const cropVal = $('#crop-select')?.value || '';
    if (!state.selectedDataUrl && !text && !cropVal) {
      setErr('Upload a photo (or tap a sample leaf), pick a crop, or describe symptoms first.');
      return;
    }
    setErr('');

    const btn = $('#detect-btn');
    const frame = $('#preview-frame');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner spinner-sm" aria-hidden="true"></span><span>Detecting disease...</span>';
    if (state.selectedDataUrl) frame?.classList.add('is-scanning');

    try {
      const res = await detectDisease(text, cropVal);
      if (res.error) {
        setErr(res.error);
        return;
      }

      state.lastDiagnosis = { ...res, thumb: state.selectedDataUrl };
      const { disease, confidence, source } = res;

      $('#res-crop').textContent = disease.crop;
      $('#res-name').textContent = disease.name;
      $('#res-source').textContent = source;

      const noteEl = $('#res-note');
      noteEl.textContent = res.note || '';
      noteEl.hidden = !res.note;

      const srcEl = $('#res-sources');
      srcEl.innerHTML = (res.sources || []).map((s) => {
        const u = typeof s === 'string' ? s : s.url;
        let h = (s && s.title) || u;
        try { if (!s.title) h = new URL(u).hostname; } catch {}
        return `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(h)}</a>`;
      }).join(' · ');
      srcEl.hidden = !(res.sources && res.sources.length);

      $('#res-conf').textContent = confidence + '%';
      $('#res-fill').style.width = confidence + '%';
      $('#res-progress').setAttribute('aria-valuenow', confidence);

      const sev = $('#res-severity');
      sev.textContent = 'Severity: ' + disease.severity;
      sev.className = 'badge ' + (disease.severity === 'High' ? 'badge-high' : disease.severity === 'Medium' ? 'badge-medium' : 'badge-low');

      const fill = (id, arr) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = (arr || []).map((t) => `<li>${esc(t)}</li>`).join('');
      };
      fill('res-causes', disease.causes);
      fill('res-symptoms', disease.symptoms);
      fill('res-organic', disease.organicTreatment);
      fill('res-chemical', disease.chemicalTreatment);
      fill('res-prevention', disease.prevention);

      $('#find-medicine-link').href = disease.id
        ? 'marketplace.html?disease=' + encodeURIComponent(disease.id)
        : 'marketplace.html?q=' + encodeURIComponent(disease.name);

      const saveBtn = $('#save-scan-btn');
      saveBtn.disabled = false;
      saveBtn.textContent = i18n[state.lang].saveScan;

      const card = $('#result-card');
      card.classList.add('is-visible');
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } finally {
      frame?.classList.remove('is-scanning');
      btn.disabled = false;
      btn.textContent = i18n[state.lang].detectBtn;
    }
  });

  $('#save-scan-btn')?.addEventListener('click', () => {
    if (!state.lastDiagnosis) return;
    const { disease, confidence, thumb } = state.lastDiagnosis;
    state.scans.unshift({
      id: Date.now(),
      diseaseId: disease.id,
      diseaseName: disease.name,
      crop: disease.crop,
      severity: disease.severity,
      confidence,
      thumb: thumb && thumb.length < 180000 ? thumb : '',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    });
    state.scans = state.scans.slice(0, 12);
    saveJSON(KEYS.scans, state.scans);
    $('#save-scan-btn').disabled = true;
    $('#save-scan-btn').textContent = 'Saved!';
    toast('Saved to Dashboard Recent scans.');
  });
}

function productSVG(cat) {
  const map = {
    Fungicide: '<rect x="24" y="20" width="32" height="46" rx="8" fill="#354F52"/><rect x="31" y="10" width="18" height="12" rx="4" fill="#52796F"/><rect x="29" y="32" width="22" height="20" rx="4" fill="#CAD2C5"/>',
    Pesticide: '<rect x="26" y="22" width="28" height="44" rx="7" fill="#52796F"/><rect x="32" y="12" width="16" height="12" rx="3" fill="#2F3E46"/><rect x="30" y="35" width="20" height="18" rx="4" fill="#FFFFFF"/>',
    Organic: '<rect x="21" y="20" width="38" height="46" rx="10" fill="#84A98C"/><path d="M26 20L31 12H49L54 20H26Z" fill="#52796F"/><path d="M31 50C31 37 39 29 51 27C50 41 43 50 31 50Z" fill="#FFFFFF"/>',
    Fertilizer: '<path d="M20 24H60L55 64H25L20 24Z" fill="#354F52"/><path d="M26 24C26 15 54 15 54 24" stroke="#52796F" stroke-width="5" stroke-linecap="round"/><rect x="28" y="35" width="24" height="17" rx="4" fill="#CAD2C5"/>',
    Tools: '<rect x="18" y="16" width="44" height="44" rx="14" fill="#DCE6DE"/><path d="M29 49L50 28" stroke="#354F52" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="27" r="8" fill="#52796F"/>'
  };
  return `<svg width="74" height="74" viewBox="0 0 80 80" fill="none" aria-hidden="true">${map[cat] || map.Tools}</svg>`;
}

function renderProducts() {
  const grid = $('#products-grid');
  if (!grid) return;

  const banner = $('#rec-banner');
  if (state.activeDisease && diseases[state.activeDisease]) {
    banner.classList.add('is-visible');
    $('#rec-disease-name').textContent = diseases[state.activeDisease].name;
  } else {
    banner.classList.remove('is-visible');
  }

  const q = state.search.trim().toLowerCase();
  const list = products.filter((p) => {
    if (state.activeCat !== 'All' && p.category !== state.activeCat) return false;
    if (state.activeDisease && !p.treats.includes(state.activeDisease)) return false;
    if (q) {
      const treats = p.treats.map((id) => diseases[id]?.name || '').join(' ').toLowerCase();
      if (!(p.name + ' ' + p.category + ' ' + treats).toLowerCase().includes(q)) return false;
    }
    return true;
  });

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><strong>No matching products</strong><span>Try another category or clear your search.</span></div>`;
    return;
  }

  grid.innerHTML = list.map((p) => {
    const treats = p.treats.map((id) => diseases[id]?.name || id).join(', ');
    const link = p.official || 'https://www.google.com/search?q=' + encodeURIComponent(p.name + ' ' + p.active);
    return `
      <article class="product-card">
        <div class="product-art">
          <span class="product-cat">${esc(p.category)}</span>
          <img src="images/${p.id}.jpg" alt="${esc(p.name)}" width="120" height="120" style="object-fit:contain;" data-cat="${esc(p.category)}" />
        </div>
        <div class="product-body">
          <h2 class="product-name">${esc(p.name)}</h2>
          <p class="product-treats">${esc(p.maker)}<br><strong>Active:</strong> ${esc(p.active)}</p>
          <p class="product-treats"><strong>Treats:</strong> ${esc(treats)}</p>
          <div class="product-foot">
            <a class="btn btn-secondary btn-sm" href="${link}" target="_blank" rel="noopener noreferrer">${p.official ? 'Official page' : 'Find product info'}</a>
          </div>
        </div>
      </article>`;
  }).join('');

  grid.querySelectorAll('img[data-cat]').forEach((img) => {
    img.addEventListener('error', () => {
      img.outerHTML = productSVG(img.dataset.cat);
    }, { once: true });
  });
}

function initMarketplace() {
  const sel = $('#disease-filter');
  sel.innerHTML = '<option value="">All diseases</option>' +
    Object.values(diseases).map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('');

  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('disease');
  const qUrl = params.get('q');
  if (fromUrl && diseases[fromUrl]) {
    state.activeDisease = fromUrl;
    sel.value = fromUrl;
  }
  if (qUrl) {
    state.search = qUrl;
    const inp = $('#search-input');
    if (inp) inp.value = qUrl;
  }

  $('#search-input').addEventListener('input', (e) => { state.search = e.target.value; renderProducts(); });
  sel.addEventListener('change', (e) => { state.activeDisease = e.target.value; renderProducts(); });
  $('#clear-filter-btn').addEventListener('click', () => {
    state.activeDisease = ''; sel.value = '';
    if (history.replaceState) history.replaceState(null, '', 'marketplace.html');
    renderProducts();
  });

  $$('[data-cat]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.activeCat = chip.dataset.cat;
      $$('[data-cat]').forEach((c) => c.classList.toggle('is-active', c === chip));
      renderProducts();
    });
  });

  renderProducts();
}

function initContact() {
  $('#contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#contact-name').value.trim();
    const status = $('#contact-status');
    status.textContent = `Thanks, ${name}! Your message was received (demo mode).`;
    status.classList.add('is-visible');
    e.target.reset();
  });
}

renderShell();
if (state.page === 'dashboard') initDashboard();
if (state.page === 'scanner') initScanner();
if (state.page === 'marketplace') initMarketplace();
if (state.page === 'contact') initContact();
