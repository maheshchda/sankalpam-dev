/**
 * Shared copy + helpers for Generic Sankalpam (/sankalpam) and Pooja Sankalpam flows.
 * Labels use ISO-like language codes (en, te, …) for t().
 */

export const SANKALPAM_LANGUAGES: { code: string; label: string }[] = [
  { code: 'sa', label: 'Sanskrit' },
  { code: 'hi', label: 'Hindi' },
  { code: 'te', label: 'Telugu' },
  { code: 'ta', label: 'Tamil' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ml', label: 'Malayalam' },
  { code: 'en', label: 'English' },
  { code: 'mr', label: 'Marathi' },
  { code: 'gu', label: 'Gujarati' },
  { code: 'bn', label: 'Bengali' },
  { code: 'or', label: 'Oriya' },
  { code: 'pa', label: 'Punjabi' },
]

export function preferredLanguageToCode(preferred: string | undefined): string {
  if (!preferred || !preferred.trim()) return ''
  const s = preferred.trim().toLowerCase()
  if (s.length === 2) return s
  const found = SANKALPAM_LANGUAGES.find(({ label }) => label.toLowerCase() === s)
  return found ? found.code : ''
}

/** Map Sankalpam language dropdown (ISO) → backend template.language enum string */
export const ISO_TO_BACKEND_LANGUAGE: Record<string, string> = {
  sa: 'sanskrit',
  hi: 'hindi',
  te: 'telugu',
  ta: 'tamil',
  kn: 'kannada',
  ml: 'malayalam',
  en: 'english',
  mr: 'marathi',
  gu: 'gujarati',
  bn: 'bengali',
  or: 'oriya',
  pa: 'punjabi',
}

export function backendLanguageFromIso(code: string): string {
  const c = (code || 'en').toLowerCase()
  return ISO_TO_BACKEND_LANGUAGE[c] || 'english'
}

/** Normalize API template.language (enum value, or stray "Language.TELUGU" strings) for comparison */
export function normalizeTemplateLanguage(raw: string | undefined): string {
  if (raw == null || raw === '') return ''
  let s = String(raw).trim().toLowerCase()
  if (s.startsWith('language.')) s = s.slice('language.'.length)
  const tail = s.includes('.') ? (s.split('.').pop() || s) : s
  return tail.toLowerCase()
}

const GENERIC_SANKALPAM_LABELS = {
  appName: { en: 'Sankalpam', te: 'సంకల్పం', hi: 'संकल्पम' },
  backToDashboard: { en: 'Back to Dashboard', te: 'డాష్‌బోర్డ్‌కు తిరిగి', hi: 'डैशबोर्ड पर वापस' },
  logout: { en: 'Logout', te: 'లాగౌట్', hi: 'लॉग आउट' },
  yourProfile: { en: 'Your profile', te: 'మీ ప్రొఫైల్', hi: 'आपकी प्रोफ़ाइल' },
  settings: { en: 'Settings', te: 'సెట్టింగ్‌లు', hi: 'सेटिंग्स' },
  pageTitle: { en: 'Generic Sankalpam', te: 'సాధారణ సంకల్పం', hi: 'सामान्य संकल्प' },
  pageIntro: {
    en: "Generate a personalized Sankalpam in your chosen language, with today's panchang for your place.",
    te: 'మీరు ఎంచుకున్న భాషలో, మీ స్థలానికి ఈ రోజు పంచాంగంతో వ్యక్తిగత సంకల్పాన్ని రూపొందించండి.',
    hi: 'अपनी चुनी हुई भाषा में, अपने स्थान के आज के पंचांग के साथ, अपना संकल्प बनाएँ।',
  },
  location: { en: 'Location', te: 'స్థానం', hi: 'स्थान' },
  getCurrentLocation: { en: 'Get current location', te: 'ప్రస్తుత స్థానం పొందండి', hi: 'अभी का स्थान लें' },
  useApproxLocation: { en: 'Use approximate location', te: 'అంచనా స్థానం ఉపయోగించండి', hi: 'अनुमानित स्थान लें' },
  locationDesc: {
    en: 'Location where the pooja and Sankalpam are being performed. Use "Get current location" (browser GPS) or "Use approximate location" (from your internet connection). You can also enter city, state, and country manually.',
    te: 'పూజ మరియు సంకల్పం నిర్వహించే స్థానం. "ప్రస్తుత స్థానం పొందండి" (బ్రౌజర్ GPS) లేదా "అంచనా స్థానం ఉపయోగించండి" ఉపయోగించండి. నగరం, రాష్ట్రం మరియు దేశాన్ని మాన్యువల్‌గా నమోదు చేయవచ్చు.',
    hi: 'वह स्थान जहाँ पूजा और संकल्प हो रहा है। "अभी का स्थान लें" (ब्राउज़र का GPS) या "अनुमानित स्थान लें" (आपके इंटरनेट कनेक्शन से) दबाएँ। शहर, राज्य और देश आप खुद भी भर सकते हैं।',
  },
  latitude: { en: 'Latitude', te: 'అక్షాంశం', hi: 'अक्षांश' },
  longitude: { en: 'Longitude', te: 'రేఖాంశం', hi: 'देशांतर' },
  latitudeLongitudeDesc: { en: 'Shown after you select a place above.', te: 'పైన స్థానం ఎంచుకున్న తర్వాత చూపిస్తుంది.', hi: 'ऊपर स्थान चुनने के बाद दिखेगा।' },
  selectCountry: { en: 'Select country...', te: 'దేశం ఎంచుకోండి...', hi: 'देश चुनें...' },
  selectState: { en: 'Select state...', te: 'రాష్ట్రం ఎంచుకోండి...', hi: 'राज्य चुनें...' },
  selectProvince: { en: 'Select province...', te: 'ప్రావిన్స్ ఎంచుకోండి...', hi: 'प्रांत चुनें...' },
  selectRegion: { en: 'Select region...', te: 'ప్రాంతం ఎంచుకోండి...', hi: 'क्षेत्र चुनें...' },
  selectCity: { en: 'Select city...', te: 'నగరం ఎంచుకోండి...', hi: 'शहर चुनें...' },
  city: { en: 'City *', te: 'నగరం *', hi: 'शहर *' },
  state: { en: 'State *', te: 'రాష్ట్రం *', hi: 'राज्य *' },
  province: { en: 'Province *', te: 'ప్రావిన్స్ *', hi: 'प्रांत *' },
  stateProvince: { en: 'State / Province *', te: 'రాష్ట్రం / ప్రావిన్స్ *', hi: 'राज्य / प्रांत *' },
  country: { en: 'Country *', te: 'దేశం *', hi: 'देश *' },
  sankalpamLanguage: { en: 'Sankalpam Language', te: 'సంకల్పం భాష', hi: 'संकल्प की भाषा' },
  languageDesc: {
    en: 'Choose the language in which the Sankalpam will be generated. This overrides your profile language for this generic Sankalpam.',
    te: 'సంకల్పం ఏ భాషలో రూపొందించబడుతుందో ఎంచుకోండి. ఈ సాధారణ సంకల్పం కోసం మీ ప్రొఫైల్ భాషను ఇది ఓవర్రైడ్ చేస్తుంది.',
    hi: 'चुनें कि संकल्प किस भाषा में बने। इस संकल्प के लिए यह आपकी प्रोफ़ाइल की भाषा की जगह लेगा।',
  },
  language: { en: 'Language', te: 'భాష', hi: 'भाषा' },
  selectLanguage: { en: 'Select language...', te: 'భాష ఎంచుకోండి...', hi: 'भाषा चुनें...' },
  // English and the scripts made by transliteration carry the same Sanskrit words (RULEBOOK §5)
  sanskritInEnglishNote: {
    en: 'The Sankalpam is said in Sanskrit. In English it is written in Roman letters, with marks (ā, ś, ṇ) that show how each sound is said.',
    te: 'సంకల్పం సంస్కృతంలో చెప్పబడుతుంది. ఇంగ్లీష్‌లో ఉచ్చారణ గుర్తులతో (ā, ś, ṇ) రోమన్ అక్షరాల్లో రాయబడుతుంది.',
  },
  sanskritInScriptNote: {
    en: "The Sankalpam is said in Sanskrit; here it is written in this language's script.",
    te: 'సంకల్పం సంస్కృతంలో చెప్పబడుతుంది; ఇక్కడ ఈ భాష లిపిలో రాయబడింది.',
  },
  generateButton: { en: 'Generate Sankalpam', te: 'సంకల్పం రూపొందించండి', hi: 'संकल्प बनाएँ' },
  generatingSankalpam: { en: 'Generating Sankalpam...', te: 'సంకల్పం రూపొందిస్తోంది...', hi: 'संकल्प बन रहा है...' },
  playSankalpam: { en: 'Play Sankalpam', te: 'సంకల్పం ప్లే చేయండి', hi: 'संकल्प सुनें' },
  playing: { en: 'Playing...', te: 'ప్లే అవుతోంది...', hi: 'चल रहा है...' },
  pause: { en: 'Pause', te: 'విరామం', hi: 'रोकें' },
  sankalpaSetupTitle: { en: 'Sankalpa setup', te: 'సంకల్ప తయారీ', hi: 'संकल्प की तैयारी' },
  sankalpaSetupParticipants: {
    en: 'Who is participating in this Sankalpam with you?',
    te: 'ఈ సంకల్పంలో మీతో పాటు ఎవరెవరు పాల్గొంటున్నారు?',
    hi: 'इस संकल्प में आपके साथ कौन-कौन शामिल है?',
  },
  profileReadyBadge: { en: 'Your details are ready for Sankalpam', te: 'మీ వివరాలు సంకల్పానికి సిద్ధంగా ఉన్నాయి', hi: 'संकल्प के लिए आपकी जानकारी तैयार है' },
  profileIncompleteBadge: {
    en: 'Add gotra and nakshatra (or rashi) in your profile for the best experience',
    te: 'మంచి అనుభవానికి ప్రొఫైల్‌లో గోత్రం మరియు నక్షత్రం (లేదా రాశి) జోడించండి',
    hi: 'अच्छे संकल्प के लिए अपनी प्रोफ़ाइल में गोत्र और नक्षत्र (या राशि) जोड़ें',
  },
  gotraNakshatraSection: { en: 'Gotra & birth star', te: 'గోత్ర & నక్షత్ర నిర్ధారణ', hi: 'गोत्र और जन्म नक्षत्र' },
  gotraFieldLabel: { en: 'Gotra', te: 'గోత్రం', hi: 'गोत्र' },
  janmaNakshatraFieldLabel: { en: 'Janma Nakshatra', te: 'జన్మ నక్షత్రం', hi: 'जन्म नक्षत्र' },
  editRitualDetails: { en: 'Edit for today', te: 'ఈ రోజు కోసం మార్చు', hi: 'आज के लिए बदलें' },
  sankalpaIntentLabel: { en: 'Purpose (Telugu elaboration)', te: 'సంకల్ప ఉద్దేశం' },
  intentGeneral: { en: 'General wellbeing', te: 'సాధారణ శ్రేయస్సు' },
  intentHealth: { en: 'Health & longevity', te: 'ఆరోగ్యం' },
  intentWealth: { en: 'Wealth', te: 'ఐశ్వర్యం' },
  intentPapam: { en: 'Removal of sins', te: 'పాప నివృత్తి' },
  intentBusiness: { en: 'Business growth', te: 'వ్యాపారాభివృద్ధి' },
  // Shown when Hindi or Marathi is chosen: the words stay Sanskrit (RULEBOOK §5)
  sanskritInDevanagariNote: {
    en: 'The Sankalpam is said in Sanskrit, so here it is the Sanskrit text, written in Devanagari.',
    te: 'సంకల్పం సంస్కృతంలో చెప్పబడుతుంది, అందుకే ఇక్కడ సంస్కృత పాఠం దేవనాగరి లిపిలో ఉంది.',
    hi: 'संकल्प संस्कृत में ही बोला जाता है, इसलिए यहाँ संस्कृत पाठ देवनागरी लिपि में है।',
  },
  // Result card
  resultTitle: {
    en: 'Sankalpam',
    te: 'సంకల్పం',
    hi: 'संकल्प',
  },
  resultSubtitle: {
    en: 'Your personalized Sankalpam',
    te: 'మీ వ్యక్తిగత సంకల్పం',
    hi: 'आपका अपना संकल्प',
  },
  generateAnother: {
    en: 'Generate another Sankalpam',
    te: 'మరో సంకల్పం రూపొందించండి',
    hi: 'नया संकल्प बनाएँ',
  },
  // Messages while generating
  chooseLanguageFirst: {
    en: 'Please choose a Sankalpam language.',
    te: 'దయచేసి సంకల్పం భాష ఎంచుకోండి.',
    hi: 'कृपया संकल्प की भाषा चुनें।',
  },
  selectCountryStateCity: {
    en: 'Please select Country, State, and City.',
    te: 'దయచేసి దేశం, రాష్ట్రం మరియు నగరం ఎంచుకోండి.',
    hi: 'कृपया देश, राज्य और शहर चुनें।',
  },
  selectCountryCity: {
    en: 'Please select Country and City.',
    te: 'దయచేసి దేశం మరియు నగరం ఎంచుకోండి.',
    hi: 'कृपया देश और शहर चुनें।',
  },
  generatingYourSankalpam: {
    en: 'Generating your Sankalpam…',
    te: 'మీ సంకల్పం రూపొందిస్తోంది…',
    hi: 'आपका संकल्प बन रहा है…',
  },
  generatedToast: {
    en: 'Sankalpam generated successfully! Starting playback...',
    te: 'సంకల్పం సిద్ధమైంది! ప్లే అవుతోంది...',
    hi: 'संकल्प बन गया! अब सुनाया जा रहा है...',
  },
  generateFailed: {
    en: 'Failed to generate Sankalpam',
    te: 'సంకల్పం రూపొందించలేకపోయాం',
    hi: 'संकल्प नहीं बन पाया',
  },
  clickPlayToStart: {
    en: 'Click play button to start Sankalpam playback',
    te: 'సంకల్పం వినడానికి ప్లే బటన్ నొక్కండి',
    hi: 'संकल्प सुनने के लिए "संकल्प सुनें" बटन दबाएँ',
  },
  // Messages while finding the place
  coordsUpdated: {
    en: 'Coordinates updated for selected place.',
    te: 'ఎంచుకున్న స్థలానికి అక్షాంశ రేఖాంశాలు వచ్చాయి.',
    hi: 'चुने गए स्थान के अक्षांश-देशांतर आ गए।',
  },
  coordsNotFound: {
    en: 'Could not resolve coordinates for this place. Sankalpam may use default location.',
    te: 'ఈ స్థలానికి అక్షాంశ రేఖాంశాలు దొరకలేదు. సంకల్పం డిఫాల్ట్ స్థానాన్ని ఉపయోగించవచ్చు.',
    hi: 'इस स्थान के अक्षांश-देशांतर नहीं मिले। संकल्प में सामान्य स्थान लिया जा सकता है।',
  },
  coordsFailed: {
    en: 'Could not get coordinates for this place.',
    te: 'ఈ స్థలానికి అక్షాంశ రేఖాంశాలు పొందలేకపోయాం.',
    hi: 'इस स्थान के अक्षांश-देशांतर नहीं मिल पाए।',
  },
  ipLocating: {
    en: 'Getting approximate location from your internet connection…',
    te: 'మీ ఇంటర్నెట్ కనెక్షన్ నుండి అంచనా స్థానం పొందుతోంది…',
    hi: 'आपके इंटरनेट कनेक्शन से अनुमानित स्थान लिया जा रहा है…',
  },
  ipLocated: {
    en: 'Approximate location set from your IP. You can edit the fields if needed.',
    te: 'మీ IP నుండి అంచనా స్థానం నింపబడింది. అవసరమైతే మార్చవచ్చు.',
    hi: 'आपके IP से अनुमानित स्थान भर दिया गया। ज़रूरत हो तो बदल सकते हैं।',
  },
  ipFailed: {
    en: 'Could not get location from IP. Please enter city, state, and country manually.',
    te: 'IP నుండి స్థానం పొందలేకపోయాం. దయచేసి నగరం, రాష్ట్రం, దేశం మీరే నమోదు చేయండి.',
    hi: 'IP से स्थान नहीं मिल पाया। कृपया शहर, राज्य और देश खुद भरें।',
  },
  geoUnsupported: {
    en: 'Geolocation is not supported by your browser. Use "Use approximate location" below.',
    te: 'మీ బ్రౌజర్‌లో GPS స్థానం అందుబాటులో లేదు. "అంచనా స్థానం ఉపయోగించండి" వాడండి.',
    hi: 'आपके ब्राउज़र में GPS से स्थान लेने की सुविधा नहीं है। "अनुमानित स्थान लें" दबाएँ।',
  },
  geoBlocked: {
    en: 'Location is blocked for this site. Use "Use approximate location" or allow location in site settings.',
    te: 'ఈ సైట్‌కు స్థానం బ్లాక్ అయింది. "అంచనా స్థానం ఉపయోగించండి" వాడండి, లేదా సైట్ సెట్టింగ్‌లలో అనుమతించండి.',
    hi: 'इस साइट के लिए स्थान बंद है। "अनुमानित स्थान लें" दबाएँ या साइट सेटिंग्स में स्थान की अनुमति दें।',
  },
  geoAsking: {
    en: 'Getting your location… Allow when your browser asks.',
    te: 'మీ స్థానం పొందుతోంది… బ్రౌజర్ అడిగినప్పుడు అనుమతించండి.',
    hi: 'आपका स्थान लिया जा रहा है… ब्राउज़र पूछे तो अनुमति दें।',
  },
  geoDetected: {
    en: 'Location detected from coordinates!',
    te: 'అక్షాంశ రేఖాంశాల నుండి స్థానం దొరికింది!',
    hi: 'अक्षांश-देशांतर से स्थान मिल गया!',
  },
  geoCoordsOnly: {
    en: 'Coordinates obtained. Enter city, state, and country manually if needed.',
    te: 'అక్షాంశ రేఖాంశాలు వచ్చాయి. అవసరమైతే నగరం, రాష్ట్రం, దేశం మీరే నమోదు చేయండి.',
    hi: 'अक्षांश-देशांतर मिल गए। ज़रूरत हो तो शहर, राज्य और देश खुद भरें।',
  },
  geoLoginAgain: {
    en: 'Please log in again, then try Get Location.',
    te: 'దయచేసి మళ్ళీ లాగిన్ అయి, మళ్ళీ ప్రయత్నించండి.',
    hi: 'कृपया फिर से लॉग इन करें, फिर स्थान लेने की कोशिश करें।',
  },
  geoLookupFailed: {
    en: 'Address lookup failed: ',
    te: 'చిరునామా దొరకలేదు: ',
    hi: 'पता नहीं मिल पाया: ',
  },
  geoAddressFailed: {
    en: 'Could not get address from coordinates. Enter city, state, and country manually.',
    te: 'అక్షాంశ రేఖాంశాల నుండి చిరునామా దొరకలేదు. నగరం, రాష్ట్రం, దేశం మీరే నమోదు చేయండి.',
    hi: 'अक्षांश-देशांतर से पता नहीं मिल पाया। शहर, राज्य और देश खुद भरें।',
  },
  geoProcessFailed: {
    en: 'Error processing location data. Please enter manually.',
    te: 'స్థాన వివరాల్లో లోపం. దయచేసి మీరే నమోదు చేయండి.',
    hi: 'स्थान की जानकारी में गड़बड़ हुई। कृपया खुद भरें।',
  },
  geoDenied: {
    en: 'Could not get your location. Use "Use approximate location" below or allow location in site settings.',
    te: 'మీ స్థానం దొరకలేదు. "అంచనా స్థానం ఉపయోగించండి" వాడండి, లేదా సైట్ సెట్టింగ్‌లలో అనుమతించండి.',
    hi: 'आपका स्थान नहीं मिल पाया। "अनुमानित स्थान लें" दबाएँ या साइट सेटिंग्स में स्थान की अनुमति दें।',
  },
  geoUnavailable: {
    en: 'Could not get your location. Use "Use approximate location" below or enter address manually.',
    te: 'మీ స్థానం దొరకలేదు. "అంచనా స్థానం ఉపయోగించండి" వాడండి, లేదా చిరునామా మీరే నమోదు చేయండి.',
    hi: 'आपका स्थान नहीं मिल पाया। "अनुमानित स्थान लें" दबाएँ या पता खुद भरें।',
  },
  geoTimeout: {
    en: 'Could not get your location. Use "Use approximate location" below or try again.',
    te: 'మీ స్థానం దొరకలేదు. "అంచనా స్థానం ఉపయోగించండి" వాడండి, లేదా మళ్ళీ ప్రయత్నించండి.',
    hi: 'आपका स्थान नहीं मिल पाया। "अनुमानित स्थान लें" दबाएँ या फिर से कोशिश करें।',
  },
  geoOtherError: {
    en: 'Could not get your location. Use "Use approximate location" below or enter manually.',
    te: 'మీ స్థానం దొరకలేదు. "అంచనా స్థానం ఉపయోగించండి" వాడండి, లేదా మీరే నమోదు చేయండి.',
    hi: 'आपका स्थान नहीं मिल पाया। "अनुमानित स्थान लें" दबाएँ या खुद भरें।',
  },
  geoUnexpected: {
    en: 'An error occurred. Try "Use approximate location" or enter manually.',
    te: 'లోపం వచ్చింది. "అంచనా స్థానం ఉపయోగించండి" ప్రయత్నించండి, లేదా మీరే నమోదు చేయండి.',
    hi: 'कुछ गड़बड़ हुई। "अनुमानित स्थान लें" आज़माएँ या खुद भरें।',
  },
} as const

/** Languages whose Sankalpam is the Sanskrit text written in another script (backend OTHER_SCRIPTS) */
export const SANSKRIT_IN_OTHER_SCRIPT = ['kn', 'ml', 'ta', 'gu', 'bn', 'or', 'pa']

export type GenericSankalpamLabelKey = keyof typeof GENERIC_SANKALPAM_LABELS

export function t(key: GenericSankalpamLabelKey, langCode: string): string {
  const row = GENERIC_SANKALPAM_LABELS[key] as Record<string, string>
  const lc = (langCode || 'en').toLowerCase()
  if (row[lc]) return row[lc]
  return row.en
}

const STATE_LEVEL_LABEL_BY_COUNTRY: Record<string, keyof typeof GENERIC_SANKALPAM_LABELS> = {
  US: 'state',
  IN: 'state',
  AU: 'state',
  CA: 'province',
  GB: 'stateProvince',
}

export function getStateLevelLabelKey(countryCode: string): keyof typeof GENERIC_SANKALPAM_LABELS {
  return STATE_LEVEL_LABEL_BY_COUNTRY[countryCode] || 'stateProvince'
}

export function getStateLevelPlaceholderKey(countryCode: string): keyof typeof GENERIC_SANKALPAM_LABELS {
  if (countryCode === 'CA') return 'selectProvince'
  return 'selectState'
}
