'use client'

import { useEffect, useState, useRef, useMemo, type ReactNode } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { isFullyVerified, isNotVerifiedError, verifyHref } from '@/lib/verification'
import { isIdList, isString, readDraft, saveDraft } from '@/lib/formDraft'
import api from '@/lib/api'
import { toast } from 'react-toastify'
import Link from 'next/link'
import SiteHeader from '@/components/SiteHeader'
import { getPoojaSlug, poojaSlugMatchesFilter } from '@/lib/poojaSlugs'
import { motion, AnimatePresence } from 'framer-motion'
import Select, { type StylesConfig } from 'react-select'
import { Check, Globe, Loader2, LocateFixed, MapPin, ShieldCheck } from 'lucide-react'
import { Country, State, City } from 'country-state-city'

interface Pooja {
  id: number
  name: string
  description: string
  duration_minutes: number
}

interface SankalpamData {
  sankalpam_text: string
  nearby_river: string
  session_id: number
  sankalpam_audio_url?: string
  profile_ready?: boolean
  highlight_names?: string[]
}

interface FamilyMemberRow {
  id: number
  name: string
  relation: string
  is_deceased?: boolean
}

function isSankalpaProfileReady(u: { gotram?: string; birth_nakshatra?: string; birth_rashi?: string } | null): boolean {
  if (!u) return false
  const g = (u.gotram || '').trim()
  const nak = (u.birth_nakshatra || '').trim()
  const rashi = (u.birth_rashi || '').trim()
  return Boolean(g && (nak || rashi))
}

function renderLineWithNameHighlights(line: string, names: string[]): ReactNode {
  const uniq = Array.from(new Set(names)).filter(Boolean).sort((a, b) => b.length - a.length)
  if (!uniq.length) return line
  const parts: ReactNode[] = []
  let remaining = line
  let key = 0
  while (remaining.length) {
    let earliest = -1
    let matched = ''
    for (const n of uniq) {
      const idx = remaining.indexOf(n)
      if (idx >= 0 && (earliest < 0 || idx < earliest)) {
        earliest = idx
        matched = n
      }
    }
    if (earliest < 0) {
      parts.push(remaining)
      break
    }
    if (earliest > 0) parts.push(remaining.slice(0, earliest))
    parts.push(
      <strong key={`h-${key++}`} className="text-xl font-bold text-amber-950">
        {matched}
      </strong>
    )
    remaining = remaining.slice(earliest + matched.length)
  }
  return <>{parts}</>
}

// Audio files are served by the API server
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// Same look as the site's other inputs: 44px high, clear border, gold focus ring
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const placeSelectStyles: StylesConfig<any, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 44,
    borderColor: state.isFocused ? '#c8860a' : '#a8a29e',
    boxShadow: state.isFocused ? '0 0 0 1px #c8860a' : 'none',
    '&:hover': { borderColor: state.isFocused ? '#c8860a' : '#78716c' },
  }),
}

// Available languages for Sankalpam (must match backend Language enum codes)
// `label` (English) must stay as it is: the profile's preferred_language is matched against it.
// `native` is what people see, in the language's own script.
const SANKALPAM_LANGUAGES: { code: string; label: string; native: string }[] = [
  { code: 'sa', label: 'Sanskrit', native: 'संस्कृतम्' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'en', label: 'English', native: 'English' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
  { code: 'or', label: 'Oriya', native: 'ଓଡ଼ିଆ' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
]

// Map profile preferred_language (API returns enum value e.g. "telugu" or code "te") to dropdown code
function preferredLanguageToCode(preferred: string | undefined): string {
  if (!preferred || !preferred.trim()) return ''
  const s = preferred.trim().toLowerCase()
  if (s.length === 2) return s // already a code
  const found = SANKALPAM_LANGUAGES.find(({ label }) => label.toLowerCase() === s)
  return found ? found.code : ''
}

// Page labels: `en` required; add other language codes (same as Sankalpam language) as needed.
const POOJA_PAGE_LABELS: Record<string, Record<string, string>> = {
  appName: { en: 'Sankalpam', te: 'సంకల్పం' },
  backToDashboard: { en: 'Back to Dashboard', te: 'డాష్‌బోర్డ్‌కు తిరిగి' },
  pageTitle: { en: 'Do a Pooja', hi: 'पूजा करें', te: 'పూజ చేయండి' },
  pageIntro: {
    en: 'Three easy steps. We have filled in what we know from your profile.',
    hi: 'तीन आसान चरण। आपकी प्रोफ़ाइल से जो पता था, वह भर दिया है।',
    te: 'మూడు సులభమైన దశలు. మీ ప్రొఫైల్ నుండి తెలిసినవి నింపాము.',
  },
  stepWhereWho: { en: 'Where and who', hi: 'कहाँ और कौन', te: 'ఎక్కడ, ఎవరు' },
  stepStart: { en: 'Start', hi: 'आरंभ', te: 'ప్రారంభం' },
  placeLabel: { en: 'Place of the pooja', hi: 'पूजा का स्थान', te: 'పూజ స్థలం' },
  changePlace: { en: 'Change place', hi: 'स्थान बदलें', te: 'స్థలం మార్చండి' },
  donePlace: { en: 'Done', hi: 'ठीक है', te: 'సరే' },
  placeMissing: {
    en: 'Choose the place where you are doing the pooja.',
    hi: 'जहाँ आप पूजा कर रहे हैं, वह स्थान चुनें।',
    te: 'మీరు పూజ చేస్తున్న స్థలాన్ని ఎంచుకోండి.',
  },
  placeHint: {
    en: 'Used for the date, time and nearby river in your Sankalpam.',
    hi: 'आपके संकल्प में तिथि, समय और पास की नदी के लिए।',
    te: 'మీ సంకల్పంలో తిథి, సమయం, దగ్గరి నది కోసం.',
  },
  locating: { en: 'Finding your location…', hi: 'आपका स्थान ढूँढ रहे हैं…', te: 'మీ స్థానాన్ని కనుగొంటున్నాం…' },
  whoTakesPart: { en: 'Who is taking part', hi: 'कौन शामिल है', te: 'ఎవరు పాల్గొంటున్నారు' },
  you: { en: 'You', hi: 'आप', te: 'మీరు' },
  addFamily: { en: 'Add family members', hi: 'परिवार के सदस्य जोड़ें', te: 'కుటుంబ సభ్యులను జోడించండి' },
  gotraLabel: { en: 'Gotra', hi: 'गोत्र', te: 'గోత్రం' },
  nakshatraLabel: { en: 'Birth star (nakshatra)', hi: 'जन्म नक्षत्र', te: 'జన్మ నక్షత్రం' },
  openProfile: { en: 'Open profile', hi: 'प्रोफ़ाइल खोलें', te: 'ప్రొఫైల్ తెరవండి' },
  choosePoojaFirst: { en: 'Choose a pooja above.', hi: 'ऊपर एक पूजा चुनें।', te: 'పైన ఒక పూజను ఎంచుకోండి.' },
  goBackToCalendar: { en: 'Back to Pooja Calendar', hi: 'पूजा कैलेंडर पर वापस', te: 'వెనక్కి' },
  logout: { en: 'Logout', hi: 'लॉग आउट', te: 'లాగౌట్' },
  getCurrentLocation: { en: 'Use my current location', hi: 'मेरा अभी का स्थान लें', te: 'ప్రస్తుత స్థానం పొందండి' },
  useApproxLocation: { en: 'Use approximate location', hi: 'अनुमानित स्थान लें', te: 'అంచనా స్థానం ఉపయోగించండి' },
  selectCountry: { en: 'Select country...', hi: 'देश चुनें...', te: 'దేశం ఎంచుకోండి...' },
  selectState: { en: 'Select state...', hi: 'राज्य चुनें...', te: 'రాష్ట్రం ఎంచుకోండి...' },
  selectProvince: { en: 'Select province...', hi: 'प्रांत चुनें...', te: 'ప్రావిన్స్ ఎంచుకోండి...' },
  selectRegion: { en: 'Select region...', hi: 'क्षेत्र चुनें...', te: 'ప్రాంతం ఎంచుకోండి...' },
  selectCity: { en: 'Select city...', hi: 'शहर चुनें...', te: 'నగరం ఎంచుకోండి...' },
  city: { en: 'City *', hi: 'शहर *', te: 'నగరం *' },
  state: { en: 'State *', hi: 'राज्य *', te: 'రాష్ట్రం *' },
  province: { en: 'Province *', hi: 'प्रांत *', te: 'ప్రావిన్స్ *' },
  stateProvince: { en: 'State / Province *', hi: 'राज्य / प्रांत *', te: 'రాష్ట్రం / ప్రావిన్స్ *' },
  country: { en: 'Country *', hi: 'देश *', te: 'దేశం *' },
  sankalpamLanguage: { en: 'Language of the Sankalpam', hi: 'संकल्प की भाषा', te: 'సంకల్పం భాష' },
  languageDesc: {
    en: 'The Sankalpam will be read in this language. Your profile language stays the same.',
    hi: 'संकल्प इसी भाषा में पढ़ा जाएगा। आपकी प्रोफ़ाइल की भाषा नहीं बदलेगी।',
    te: 'సంకల్పం ఈ భాషలో చదవబడుతుంది. మీ ప్రొఫైల్ భాష మారదు.',
  },
  language: { en: 'Language', hi: 'भाषा', te: 'భాష' },
  selectAPooja: { en: 'Choose a pooja', hi: 'पूजा चुनें', te: 'పూజ ఎంచుకోండి' },
  poojaListDesc: {
    en: 'These poojas are ready in the language you chose.',
    hi: 'ये पूजाएँ आपकी चुनी हुई भाषा में तैयार हैं।',
    te: 'ఈ పూజలు మీరు ఎంచుకున్న భాషలో సిద్ధంగా ఉన్నాయి.',
  },
  selectLangFirst: { en: 'Select a language above to see available poojas.', te: 'అందుబాటులో ఉన్న పూజలను చూడడానికి పైన భాషను ఎంచుకోండి.' },
  noPoojasForLang: {
    en: 'No pooja is ready in this language yet. Please choose another language above.',
    hi: 'इस भाषा में अभी कोई पूजा तैयार नहीं है। कृपया ऊपर कोई दूसरी भाषा चुनें।',
    te: 'ఈ భాషలో ఇంకా ఏ పూజా సిద్ధంగా లేదు. దయచేసి పైన మరో భాషను ఎంచుకోండి.',
  },
  duration: { en: 'Duration', hi: 'अवधि', te: 'వ్యవధి' },
  minutes: { en: 'minutes', hi: 'मिनट', te: 'నిమిషాలు' },
  sankalpam: { en: 'Sankalpam', hi: 'संकल्प', te: 'సంకల్పం' },
  nearbyRiver: { en: 'Nearby river', hi: 'पास की नदी', te: 'దగ్గరి నది' },
  generatingSankalpam: { en: 'Preparing your Sankalpam…', hi: 'आपका संकल्प तैयार हो रहा है…', te: 'మీ సంకల్పం సిద్ధమవుతోంది…' },
  playSankalpam: { en: 'Play Sankalpam', hi: 'संकल्प चलाएँ', te: 'సంకల్పం ప్లే చేయండి' },
  playing: { en: 'Playing...', hi: 'चल रहा है...', te: 'ప్లే అవుతోంది...' },
  pause: { en: 'Pause', hi: 'रोकें', te: 'విరామం' },
  rewind: { en: 'Back', hi: 'पीछे', te: 'వెనుకకు' },
  forward: { en: 'Forward', hi: 'आगे', te: 'ముందుకు' },
  audioPreparing: {
    en: 'Preparing the audio. You can start reading meanwhile.',
    hi: 'आवाज़ तैयार हो रही है। तब तक आप पढ़ना शुरू कर सकते हैं।',
    te: 'ఆడియో సిద్ధమవుతోంది. ఈలోగా మీరు చదవడం ప్రారంభించవచ్చు.',
  },
  audioUnavailable: {
    en: 'Audio is not available right now. Press Play to read along line by line.',
    hi: 'अभी आवाज़ उपलब्ध नहीं है। "संकल्प चलाएँ" दबाएँ, पंक्तियाँ एक-एक करके आगे बढ़ेंगी।',
    te: 'ప్రస్తుతం ఆడియో అందుబాటులో లేదు. వరుసగా చదవడానికి ప్లే నొక్కండి.',
  },
  profileIncompleteBadge: {
    en: 'Add your gotra and birth star in your profile, so they are in your Sankalpam.',
    hi: 'अपनी प्रोफ़ाइल में गोत्र और जन्म नक्षत्र जोड़ें, ताकि वे आपके संकल्प में आएँ।',
    te: 'మంచి అనుభవానికి ప్రొఫైల్‌లో గోత్రం మరియు నక్షత్రం (లేదా రాశి) జోడించండి',
  },
  gotraNakshatraSection: { en: 'Gotra and birth star', hi: 'गोत्र और जन्म नक्षत्र', te: 'గోత్ర & నక్షత్ర నిర్ధారణ' },
  editRitualDetails: { en: 'Edit for today', hi: 'आज के लिए बदलें', te: 'ఈ రోజు కోసం మార్చు' },
  sankalpaIntentLabel: { en: 'Purpose of the Sankalpam', hi: 'संकल्प का उद्देश्य', te: 'సంకల్ప ఉద్దేశం' },
  intentGeneral: { en: 'General wellbeing', te: 'సాధారణ శ్రేయస్సు' },
  intentHealth: { en: 'Health & longevity', te: 'ఆరోగ్యం' },
  intentWealth: { en: 'Wealth', te: 'ఐశ్వర్యం' },
  intentPapam: { en: 'Removal of sins', te: 'పాప నివృత్తి' },
  intentBusiness: { en: 'Business growth', te: 'వ్యాపారాభివృద్ధి' },
  verifyNeededTitle: {
    en: 'One last step before you start',
    hi: 'शुरू करने से पहले एक आख़िरी कदम',
    te: 'ప్రారంభించే ముందు చివరి అడుగు',
  },
  verifyNeededBody: {
    en: 'Please verify your email and phone. It takes about a minute, and then you come back to this page.',
    hi: 'कृपया अपना ईमेल और फ़ोन वेरिफ़ाई करें। लगभग एक मिनट लगेगा, फिर आप इसी पेज पर लौट आएँगे।',
    te: 'దయచేసి మీ ఇమెయిల్ మరియు ఫోన్‌ను ధృవీకరించండి. సుమారు ఒక నిమిషం పడుతుంది, తర్వాత మీరు ఈ పేజీకి తిరిగి వస్తారు.',
  },
  verifyNow: { en: 'Verify now', hi: 'अभी वेरिफ़ाई करें', te: 'ఇప్పుడే ధృవీకరించండి' },
  startThePooja: {
    en: 'Start the Pooja',
    te: 'పూజను ప్రారంభించండి',
    hi: 'पूजा आरंभ करें',
    sa: 'पूजां आरभत',
    ta: 'பூஜையைத் தொடங்குங்கள்',
    kn: 'ಪೂಜೆಯನ್ನು ಪ್ರಾರಂಭಿಸಿ',
    ml: 'പൂജ ആരംഭിക്കുക',
    mr: 'पूजा सुरू करा',
    gu: 'પૂજા શરૂ કરો',
    bn: 'পূজা শুরু করুন',
    or: 'ପୂଜା ଆରମ୍ଭ କରନ୍ତୁ',
    pa: 'ਪੂਜਾ ਸ਼ੁਰੂ ਕਰੋ',
  },
  poojaPreparationTitle: {
    en: 'Pooja preparation',
    te: 'పూజ సిద్ధత',
    hi: 'पूजा की तैयारी',
    sa: 'पूजा-पूर्वतैयारी',
    ta: 'பூஜை தயாரிப்பு',
    kn: 'ಪೂಜೆ ತಯಾರಿ',
    ml: 'പൂജയുടെ തയ്യാറെടുപ്പ്',
    mr: 'पूजा तयारी',
    gu: 'પૂજાની તૈયારી',
    bn: 'পূজার প্রস্তুতি',
    or: 'ପୂଜା ପ୍ରସ୍ତୁତି',
    pa: 'ਪੂਜਾ ਦੀ ਤਿਆਰੀ',
  },
  poojaPreparationBody: {
    en: 'Prepare a clean, sacred space; bathe and dress suitably; set up the altar and offerings before you begin the Sankalpam.',
    te: 'శుభ్రమైన పవిత్ర స్థలం సిద్ధం చేయండి; స్నానం చేసి తగిన వస్త్రాలు ధరించండి; సంకల్పానికి ముందు వేదిక లేదా అర్చన సామగ్రిని అమర్చండి.',
    hi: 'स्वच्छ एवं पवित्र स्थान तैयार करें; स्नान कर उपयुक्त वस्त्र धारण करें; संकल्प से पूर्व वेदी-सामग्री व्यवस्थित करें।',
    sa: 'शुद्धं पवित्रं च स्थानं सज्जयतु; स्नानं कृत्वा युक्तवस्त्रं धारयतु; संकल्पात् पूर्वं वेदिकां उपकरणानि च व्यवस्थापयतु।',
    ta: 'சுத்தமான புனித இடத்தைத் தயாருங்கள்; குளித்து ஏற்றவுடை அணியுங்கள்; சங்கல்பத்திற்கு முன் வேதிகையை அமைக்கவும்.',
    kn: 'ಶುದ್ಧವಾದ ಪವಿತ್ರ ಸ್ಥಳವನ್ನು ಸಿದ್ಧಿಸಿ; ಸ್ನಾನ ಮಾಡಿ ಮರ್ಯಾದೆಯ ವಸ್ತ್ರ ಧರಿಸಿ; ಸಂಕಲ್ಪಕ್ಕು ಮುನ್ನ ವೇದಿಕೆಯನ್ನು ಸಜ್ಜುಗೊಳಿಸಿ.',
    ml: 'വിശുദ്ധമായ സ്ഥലം തയ്യാറാക്കുക; സ്നാനം ചെയ്ത് ഉചിതമായ വസ്ത്രം ധരിക്കുക; സംകല്പത്തിന് മുമ്പ് വേദികയം സജ്ജമാക്കുക.',
    mr: 'स्वच्छ पवित्र जागा तयार करा; अंघोळ घेऊन योग्य वस्त्रे घाला; संकल्पापूर्वी वेदी व सामग्री व्यवस्थित करा.',
    gu: 'સ્વચ્છ પવિત્ર સ્થાન તૈયાર કરો; સ્નાન કરી યોગ્ય વસ્ત્રો પહેરો; સંકલ્પ પહેલાં વેદી ગોઠવો.',
    bn: 'পরিষ্কার পবিত্র স্থান প্রস্তুত করুন; স্নান করে উপযুক্ত বস্ত্র পরিধান করুন; সংকল্পের আগে বেদি সাজান।',
    or: 'ସ୍ୱଚ୍ଛ ପବିତ୍ର ସ୍ଥାନ ପ୍ରସ୍ତୁତ କରନ୍ତୁ; ସ୍ନାନ କରି ଉପଯୁକ୍ତ ବସ୍ତ୍ର ପିନ୍ଧନ୍ତୁ; ସଂକଳ୍ପ ପୂର୍ବେ ବେଦୀ ବ୍ୟବସ୍ଥା କରନ୍ତୁ।',
    pa: 'ਸਾਫ਼ ਪਵਿੱਤਰ ਸਥਾਨ ਤਿਆਰ ਕਰੋ; ਇਸ਼ਨਾਨ ਕਰਕੇ ਢੁਕਵੇਂ ਕਪੜੇ ਪਾਓ; ਸੰਕਲਪ ਤੋਂ ਪਹਿਲਾਂ ਵੇਦੀ ਤਿਆਰ ਕਰੋ।',
  },
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function t (key: keyof typeof POOJA_PAGE_LABELS, langCode: string): string {
  const labels = POOJA_PAGE_LABELS[key]
  const lc = (langCode || 'en').toLowerCase()
  if (labels[lc]) return labels[lc]
  return labels.en
}

// Label for the middle field (State/Province/Region) depending on country
const STATE_LEVEL_LABEL_BY_COUNTRY: Record<string, keyof typeof POOJA_PAGE_LABELS> = {
  US: 'state',           // United States
  IN: 'state',           // India
  AU: 'state',           // Australia
  CA: 'province',        // Canada
  GB: 'stateProvince',   // United Kingdom (could use "County" - dataset uses states)
}
function getStateLevelLabelKey(countryCode: string): keyof typeof POOJA_PAGE_LABELS {
  return STATE_LEVEL_LABEL_BY_COUNTRY[countryCode] || 'stateProvince'
}
function getStateLevelPlaceholderKey(countryCode: string): keyof typeof POOJA_PAGE_LABELS {
  if (countryCode === 'CA') return 'selectProvince'
  return 'selectState'
}

type PoojaPageProps = {
  /** When set, show only poojas matching this type (e.g. /pooja/ganesha shows only Ganesh Pooja) */
  includedPooja?: 'ganesha' | 'lakshmi' | null
  /** From /pooja/[poojaSlug] or calendar — show only the pooja whose name slug matches */
  filterPoojaSlug?: string | null
  /** From `?from=calendar` — prefer passing from /pooja/[slug] inside Suspense so the nav "Go Back" works */
  fromCalendar?: boolean
}

function isGaneshaPooja(name: string): boolean {
  const value = (name || '').toLowerCase()
  return value.includes('ganesh') || value.includes('ganesha') || value.includes('vinayaka')
}

function isLakshmiPooja(name: string): boolean {
  const value = (name || '').toLowerCase()
  return value.includes('lakshmi') || value.includes('laxmi')
}

function matchesIncludedPooja(name: string, includedPooja: 'ganesha' | 'lakshmi' | null): boolean {
  if (!includedPooja) return true
  if (includedPooja === 'ganesha') return isGaneshaPooja(name)
  if (includedPooja === 'lakshmi') return isLakshmiPooja(name)
  return true
}

/** What this page keeps in the tab, so Back or a reload does not lose it (see lib/formDraft.ts) */
type PoojaDraft = {
  /** The profile values the place and language were based on; if the profile changed since, the profile wins */
  profileStamp: string
  location: { city: string; state: string; country: string; latitude: string; longitude: string }
  countryCode: string
  stateCode: string
  language: string
  chosenPoojaId: number | null
  participantIds: number[] | null
  intent: string
  showGotraNakEdit: boolean
  gotra: string
  nakshatra: string
}

const SANKALPA_INTENTS = ['general', 'health', 'wealth', 'papam', 'business']

export function PoojaPageContent({
  includedPooja = null,
  filterPoojaSlug = null,
  fromCalendar: fromCalendarProp,
}: PoojaPageProps) {
  const searchParams = useSearchParams()
  const [fromCalendar, setFromCalendar] = useState(() =>
    fromCalendarProp === true || fromCalendarProp === false ? fromCalendarProp : false
  )
  const poojaSlugFromUrl = searchParams.get('pooja')

  useEffect(() => {
    if (fromCalendarProp === true || fromCalendarProp === false) {
      setFromCalendar(fromCalendarProp)
      return
    }
    const fromQuery =
      searchParams.get('from') === 'calendar' ||
      (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('from') === 'calendar')
    setFromCalendar(fromQuery)
  }, [fromCalendarProp, searchParams])
  const effectivePoojaSlug = filterPoojaSlug ?? poojaSlugFromUrl
  const { user, loading: authLoading, refreshUser } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  // Starting needs a verified email and phone; until then step 3 shows a "Verify now" button
  const needsVerification = !!user && !isFullyVerified(user)
  const queryString = searchParams.toString()
  const verifyLink = verifyHref(queryString ? `${pathname}?${queryString}` : pathname)

  const [poojas, setPoojas] = useState<Pooja[]>([])
  // Only the pooja list waits for this; the rest of the page shows at once
  const [poojasLoading, setPoojasLoading] = useState(true)
  const poojaFetchIdRef = useRef(0)
  const [chosenPoojaId, setChosenPoojaId] = useState<number | null>(null)
  const [selectedPooja, setSelectedPooja] = useState<Pooja | null>(null)
  const [sankalpamLanguageCode, setSankalpamLanguageCode] = useState<string>('en')

  const [location, setLocation] = useState({
    city: '',
    state: '',
    country: '',
    latitude: '',
    longitude: '',
  })

  // Country/state/city use country-state-city (states by country, cities by country+state or country-only)
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('')
  const [selectedStateCode, setSelectedStateCode] = useState<string>('')
  const [placeEditorOpen, setPlaceEditorOpen] = useState(false)
  const [locating, setLocating] = useState(false)
  // True once the profile has been read (or could not be), so an empty place means "really empty"
  const [profileChecked, setProfileChecked] = useState(false)
  const sankalpamPanelRef = useRef<HTMLElement | null>(null)

  // Some countries have no states/provinces; options depend on selected country
  const statesForCountry = useMemo(
    () => (selectedCountryCode ? State.getStatesOfCountry(selectedCountryCode) : []),
    [selectedCountryCode]
  )
  const hasStates = statesForCountry.length > 0

  const [sankalpam, setSankalpam] = useState<SankalpamData | null>(null)
  const [sankalpamLoading, setSankalpamLoading] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentLine, setCurrentLine] = useState(0)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  // The text comes back in 1-2 s; the audio takes 10-20 s more and is made separately
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'ready' | 'failed'>('idle')
  // Bumped on every new Start or language change, so a late answer for an older sankalpam is ignored
  const generationIdRef = useRef(0)
  const [playbackCurrentTime, setPlaybackCurrentTime] = useState(0)
  const [playbackDuration, setPlaybackDuration] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const visualIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const profileInitDoneRef = useRef(false)
  // Latest profile from server (so Pooja page always gets current address)
  const [userProfileForLocation, setUserProfileForLocation] = useState<{
    current_city?: string
    current_state?: string
    current_country?: string
    birth_city?: string
    birth_state?: string
    birth_country?: string
    preferred_language?: string
  } | null>(null)

  const [familyMembers, setFamilyMembers] = useState<FamilyMemberRow[] | null>(null)
  const [participantIds, setParticipantIds] = useState<number[] | null>(null)
  const [sankalpaIntent, setSankalpaIntent] = useState('general')
  const [showGotraNakEdit, setShowGotraNakEdit] = useState(false)
  const [gotraOverride, setGotraOverride] = useState('')
  const [nakshatraOverride, setNakshatraOverride] = useState('')
  const familyHydratedRef = useRef(false)

  // What was filled in earlier in this tab (Back, or a reload after the page got stuck)
  const draftRef = useRef<Partial<PoojaDraft> | null>(null)
  const draftReadRef = useRef(false)
  const profileStampRef = useRef('')
  const draftKey = user ? `pooja:${user.id}` : ''

  useEffect(() => {
    if (!draftKey || draftReadRef.current) return
    draftReadRef.current = true
    const d = readDraft<PoojaDraft>(draftKey)
    draftRef.current = d
    if (!d) return
    if (isString(d.intent) && SANKALPA_INTENTS.includes(d.intent)) setSankalpaIntent(d.intent)
    if (typeof d.showGotraNakEdit === 'boolean') setShowGotraNakEdit(d.showGotraNakEdit)
    if (isString(d.gotra)) setGotraOverride(d.gotra)
    if (isString(d.nakshatra)) setNakshatraOverride(d.nakshatra)
    // Kept only if that pooja is still in the list once it loads (see fetchPoojas)
    if (typeof d.chosenPoojaId === 'number') setChosenPoojaId(d.chosenPoojaId)
  }, [draftKey])

  // Fetch latest user profile when Pooja page loads so we have current Country, State, City
  useEffect(() => {
    if (authLoading || !user) return
    api.get('/api/auth/me')
      .then((res) => setUserProfileForLocation(res.data))
      .catch(() => setProfileChecked(true))
  }, [authLoading, user])

  useEffect(() => {
    if (authLoading || !user) return
    api
      .get('/api/family/members')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : []
        setFamilyMembers(
          list.map((m: { id: number; name: string; relation: string; is_deceased?: boolean }) => ({
            id: m.id,
            name: m.name,
            relation: m.relation,
            is_deceased: m.is_deceased,
          }))
        )
      })
      .catch(() => setFamilyMembers([]))
  }, [authLoading, user])

  useEffect(() => {
    if (familyMembers === null || familyHydratedRef.current) return
    familyHydratedRef.current = true
    if (familyMembers.length === 0) {
      setParticipantIds([])
      return
    }
    const saved = draftRef.current?.participantIds
    if (isIdList(saved)) {
      const ids = new Set(familyMembers.map((m) => m.id))
      setParticipantIds(saved.filter((id) => ids.has(id)))
      return
    }
    setParticipantIds(familyMembers.filter((m) => !m.is_deceased).map((m) => m.id))
  }, [familyMembers])

  // Initialize location and language from user profile once.
  // Preference order:
  // - Language: preferred_language, fallback English
  // - Location: current address (where user lives now) first, fallback to birth place
  useEffect(() => {
    if (!userProfileForLocation || profileInitDoneRef.current) return
    profileInitDoneRef.current = true

    const birthCity = userProfileForLocation.birth_city?.trim()
    const birthState = userProfileForLocation.birth_state?.trim()
    const birthCountry = userProfileForLocation.birth_country?.trim()
    const currentCity = userProfileForLocation.current_city?.trim()
    const currentState = userProfileForLocation.current_state?.trim()
    const currentCountry = userProfileForLocation.current_country?.trim()
    const city = currentCity || birthCity
    const state = currentState || birthState
    const country = currentCountry || birthCountry
    const prefLang = userProfileForLocation.preferred_language

    // Filled in earlier in this tab, and the profile has not changed since: keep what they chose
    const stamp = JSON.stringify([currentCity, currentState, currentCountry, birthCity, birthState, birthCountry, prefLang || ''])
    profileStampRef.current = stamp
    const d = draftRef.current
    if (d && d.profileStamp === stamp && d.location && typeof d.location === 'object') {
      const loc = d.location
      setLocation({
        city: isString(loc.city) ? loc.city : '',
        state: isString(loc.state) ? loc.state : '',
        country: isString(loc.country) ? loc.country : '',
        latitude: isString(loc.latitude) ? loc.latitude : '',
        longitude: isString(loc.longitude) ? loc.longitude : '',
      })
      setSelectedCountryCode(isString(d.countryCode) ? d.countryCode : '')
      setSelectedStateCode(isString(d.stateCode) ? d.stateCode : '')
      setSankalpamLanguageCode(isString(d.language) && d.language ? d.language : preferredLanguageToCode(prefLang) || 'en')
      setProfileChecked(true)
      return
    }

    if (country || state || city) {
      let countryCode = ''
      let stateCode = ''
      if (country) {
        const match = Country.getAllCountries().find(
          (c) => c.name.toLowerCase() === country.toLowerCase()
        )
        if (match) {
          countryCode = match.isoCode
          const states = State.getStatesOfCountry(match.isoCode)
          if (state && states.length > 0) {
            const stateMatch = states.find(
              (s) => s.name.toLowerCase() === state.toLowerCase()
            )
            if (stateMatch) stateCode = stateMatch.isoCode
          }
        }
      }
      setLocation((prev) => ({
        ...prev,
        city: city || prev.city,
        state: state || prev.state,
        country: country || prev.country,
        latitude: '',
        longitude: '',
      }))
      if (countryCode) setSelectedCountryCode(countryCode)
      if (stateCode) setSelectedStateCode(stateCode)
    }

    const langCode = preferredLanguageToCode(prefLang)
    setSankalpamLanguageCode(langCode || 'en')
    setProfileChecked(true)
  }, [userProfileForLocation])

  // When location is set from Get current location / IP, sync country and state codes so dropdowns show correctly
  useEffect(() => {
    if (location.country && !selectedCountryCode) {
      const match = Country.getAllCountries().find(
        (c) => c.name.toLowerCase() === location.country.trim().toLowerCase()
      )
      if (match) setSelectedCountryCode(match.isoCode)
    }
  }, [location.country, selectedCountryCode])
  useEffect(() => {
    if (location.state && selectedCountryCode && !selectedStateCode) {
      const match = State.getStatesOfCountry(selectedCountryCode).find(
        (s) => s.name.toLowerCase() === location.state.trim().toLowerCase()
      )
      if (match) setSelectedStateCode(match.isoCode)
    }
  }, [location.state, selectedCountryCode, selectedStateCode])

  // Keep what is filled in, so Back or a reload does not make them fill it in again
  useEffect(() => {
    if (!draftKey || !profileChecked) return
    const savedIds = draftRef.current?.participantIds
    saveDraft<PoojaDraft>(draftKey, {
      profileStamp: profileStampRef.current,
      location,
      countryCode: selectedCountryCode,
      stateCode: selectedStateCode,
      language: sankalpamLanguageCode,
      chosenPoojaId,
      // Family list not loaded yet: keep the earlier choice instead of forgetting it
      participantIds: participantIds ?? (isIdList(savedIds) ? savedIds : null),
      intent: sankalpaIntent,
      showGotraNakEdit,
      gotra: gotraOverride,
      nakshatra: nakshatraOverride,
    })
  }, [
    draftKey,
    profileChecked,
    location,
    selectedCountryCode,
    selectedStateCode,
    sankalpamLanguageCode,
    chosenPoojaId,
    participantIds,
    sankalpaIntent,
    showGotraNakEdit,
    gotraOverride,
    nakshatraOverride,
  ])

  // Not logged in: send to login, and come back to this same pooja (login page tells them why) afterwards
  useEffect(() => {
    if (!authLoading && !user) {
      const back = window.location.pathname + window.location.search
      router.push(`/login?returnUrl=${encodeURIComponent(back)}`)
    }
  }, [authLoading, user, router])

  // When language is selected, load poojas for that language; when language is cleared or changed, clear selection
  useEffect(() => {
    // Wait for the profile, so the list is fetched once, in the profile's language
    if (!authLoading && user && profileChecked) {
      generationIdRef.current++
      stopVisualPlayback()
      setSankalpamLoading(false)
      setAudioState('idle')
      if (sankalpamLanguageCode) {
        fetchPoojas(sankalpamLanguageCode)
        setSelectedPooja(null)
        setSankalpam(null)
        setAudioUrl(null)
        setIsPlaying(false)
        setCurrentLine(0)
      } else {
        setPoojas([])
        setSelectedPooja(null)
        setSankalpam(null)
        setAudioUrl(null)
        setPoojasLoading(false)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user, profileChecked, sankalpamLanguageCode, includedPooja, filterPoojaSlug, effectivePoojaSlug])

  const fetchPoojas = async (languageCode: string) => {
    // Ignore an older answer that arrives after a newer one (e.g. language changed quickly)
    const fetchId = ++poojaFetchIdRef.current
    try {
      setPoojasLoading(true)
      const response = await api.get('/api/pooja/list', {
        params: languageCode ? { language_code: languageCode } : undefined,
      })
      let poojaList: Pooja[] = Array.isArray(response.data) ? response.data : []

      // If there are no templates for selected language, fall back to general pooja list.
      if (languageCode && poojaList.length === 0) {
        const fallbackResponse = await api.get('/api/pooja/list')
        poojaList = Array.isArray(fallbackResponse.data) ? fallbackResponse.data : []
      }

      // When coming from /pooja/[slug] or ?pooja=slug, show only that calendar pooja
      if (effectivePoojaSlug) {
        poojaList = poojaList.filter((pooja) =>
          poojaSlugMatchesFilter(pooja.name, effectivePoojaSlug)
        )
      }
      // When on /pooja/ganesha or /pooja/lakshmi, show only poojas of that type
      else if (includedPooja) {
        poojaList = poojaList.filter((pooja) => matchesIncludedPooja(pooja.name, includedPooja))
      }

      // Sort so Ganesh Pooja appears first if present
      poojaList.sort((a, b) => {
        const aIsGanesh = a.name.toLowerCase().includes('ganesh')
        const bIsGanesh = b.name.toLowerCase().includes('ganesh')
        if (aIsGanesh && !bIsGanesh) return -1
        if (!aIsGanesh && bIsGanesh) return 1
        return a.name.localeCompare(b.name)
      })

      if (fetchId !== poojaFetchIdRef.current) return
      setPoojas(poojaList)
      // One pooja (e.g. opened from the calendar): it is chosen already. Several: keep the choice if still there.
      setChosenPoojaId((prev) =>
        poojaList.length === 1 ? poojaList[0].id : poojaList.some((p) => p.id === prev) ? prev : null
      )
    } catch (error) {
      if (fetchId !== poojaFetchIdRef.current) return
      console.error('Error fetching poojas:', error)
      toast.error('Failed to load poojas')
    } finally {
      if (fetchId === poojaFetchIdRef.current) setPoojasLoading(false)
    }
  }

  const reverseGeocode = async (lat: string, lon: string) => {
    try {
      const response = await api.get('/api/templates/reverse-geocode', {
        params: { latitude: lat, longitude: lon },
      })

      if (response.data.city || response.data.state || response.data.country) {
        setLocation((prev) => ({
          ...prev,
          city: response.data.city || prev.city,
          state: response.data.state || prev.state,
          country: response.data.country || prev.country,
          latitude: lat,
          longitude: lon,
        }))
        toast.success('Location detected from coordinates!')
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error)
      toast.error('Could not detect location from coordinates. Please enter manually.')
    }
  }

  // Fallback: get approximate location from IP (works when browser geolocation is blocked or fails)
  const getApproximateLocationFromIP = async () => {
    setLocating(true)
    try {
      const res = await fetch('https://ipapi.co/json/')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      const city = data.city || ''
      const state = data.region || data.region_code || ''
      const country = data.country_name || data.country_code || ''
      const lat = data.latitude != null ? String(data.latitude) : ''
      const lon = data.longitude != null ? String(data.longitude) : ''
      setSelectedCountryCode('')
      setSelectedStateCode('')
      setLocation({
        city,
        state,
        country,
        latitude: lat,
        longitude: lon,
      })
      toast.success('Approximate location set. You can change it if needed.')
    } catch (err) {
      console.error('[Pooja Location] IP lookup failed:', err)
      toast.error('Could not find your location. Please choose country, state and city.')
    } finally {
      setLocating(false)
    }
  }

  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser. Use "Use approximate location" below.')
      return
    }

    // Check permission state when supported (Chrome, etc.)
    let permissionState: string | null = null
    if ('permissions' in navigator && 'query' in navigator.permissions) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName })
        permissionState = result.state
        if (result.state === 'denied') {
          toast.error('Location is blocked for this site. Use "Use approximate location" or allow location in site settings.')
          return
        }
      } catch {
        // Permissions API not fully supported, continue with getCurrentPosition
      }
    }

    try {
      setLocating(true)

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const lat = position.coords.latitude.toString()
            const lon = position.coords.longitude.toString()

            setLocation({
              city: '',
              state: '',
              country: '',
              latitude: lat,
              longitude: lon,
            })

            try {
              const response = await api.get('/api/templates/reverse-geocode', {
                params: { latitude: lat, longitude: lon },
              })

              if (response.data.city || response.data.state || response.data.country) {
                setSelectedCountryCode('')
                setSelectedStateCode('')
                setLocation({
                  city: response.data.city || '',
                  state: response.data.state || '',
                  country: response.data.country || '',
                  latitude: lat,
                  longitude: lon,
                })
                toast.success('Location found.')
              } else {
                toast.warning('Coordinates obtained. Enter city, state, and country manually if needed.')
              }
            } catch (err: any) {
              console.error('[Pooja Location] Reverse geocode failed:', err)
              const status = err.response?.status
              const detail = err.response?.data?.detail
              if (status === 401) {
                toast.error('Please log in again, then try Get Location.')
              } else if (detail && typeof detail === 'string') {
                toast.error(`Address lookup failed: ${detail}`)
              } else {
                toast.error('Could not get address from coordinates. Enter city, state, and country manually.')
              }
            }
          } catch (error) {
            console.error('[Pooja Location] Process error:', error)
            toast.error('Error processing location data. Please enter manually.')
          } finally {
            setLocating(false)
          }
        },
        (error) => {
          console.error('[Pooja Location] Geolocation error:', error.code, error.message)
          let errorMessage = 'Could not get your location. '

          switch (error.code) {
            case 1: // PERMISSION_DENIED
              errorMessage += 'Use "Use approximate location" below or allow location in site settings.'
              break
            case 2: // POSITION_UNAVAILABLE
              errorMessage += 'Use "Use approximate location" below or enter address manually.'
              break
            case 3: // TIMEOUT
              errorMessage += 'Use "Use approximate location" below or try again.'
              break
            default:
              errorMessage += 'Use "Use approximate location" below or enter manually.'
          }

          toast.error(errorMessage)
          setLocating(false)
        },
        {
          enableHighAccuracy: false, // false often works better on desktop (faster, fewer timeouts)
          timeout: 20000,
          maximumAge: 120000, // Use cached position up to 2 min
        }
      )
    } catch (error) {
      console.error('[Pooja Location] getCurrentLocation error:', error)
      toast.error('An error occurred. Try "Use approximate location" or enter manually.')
      setLocating(false)
    }
  }

  // Forward geocode: when country, state, city are selected, fetch lat/lon in the background.
  // No pop-up messages: people did not ask for this, and the sankalpam still works with
  // city/state/country alone if it fails.
  const fetchLatLonFromPlace = async (city: string, state: string, country: string) => {
    const c = city?.trim()
    const s = state?.trim()
    const co = country?.trim()
    if (!c || !co) return
    try {
      const response = await api.get('/api/templates/forward-geocode', {
        params: { city: c, state: s, country: co },
      })
      const lat = response.data?.latitude ?? ''
      const lon = response.data?.longitude ?? ''
      setLocation((prev) => ({ ...prev, latitude: lat, longitude: lon }))
    } catch (err) {
      console.error('Forward geocode failed:', err)
      setLocation((prev) => ({ ...prev, latitude: '', longitude: '' }))
    }
  }

  // When user has selected place (country + city, and state if country has states), get lat/lon automatically
  const placeKeyRef = useRef<string>('')
  useEffect(() => {
    const city = location.city?.trim()
    const state = location.state?.trim()
    const country = location.country?.trim()
    const key = `${country}|${state}|${city}`
    const placeComplete = city && country && (hasStates ? state : true)
    if (placeComplete && key !== placeKeyRef.current) {
      placeKeyRef.current = key
      // Only call backend if we don't already have coordinates (e.g. from package or previous fetch)
      if (!location.latitude || !location.longitude) {
        fetchLatLonFromPlace(city, state || '', country)
      }
    }
    if (!city || !country) placeKeyRef.current = ''
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.country, location.state, location.city, location.latitude, location.longitude, hasStates])

  const toggleParticipant = (memberId: number) => {
    setParticipantIds((prev) => {
      if (prev === null) return prev
      if (prev.includes(memberId)) return prev.filter((x) => x !== memberId)
      return [...prev, memberId]
    })
  }

  const generateSankalpam = async (sessionId: number, genId: number) => {
    let textReady = false
    try {
      setSankalpamLoading(true)

      const city = location.city?.trim()
      const state = location.state?.trim()
      const country = location.country?.trim()

      const needState = State.getStatesOfCountry(selectedCountryCode || '').length > 0
      if (!city || !country || (needState && !state)) {
        toast.error(needState ? 'Please select Country, State, and City.' : 'Please select Country and City.')
        setSankalpamLoading(false)
        return
      }

      // Generate sankalpam for this session, location, and selected language
      // Send browser timezone so Panchang (tithi, nakshatra, yoga, karana) is correct for user's location
      const tzOffsetHours = -new Date().getTimezoneOffset() / 60
      const response = await api.post('/api/sankalpam/generate', {
        session_id: sessionId,
        location_city: city,
        location_state: state,
        location_country: country,
        latitude: location.latitude || null,
        longitude: location.longitude || null,
        timezone_offset_hours: tzOffsetHours,
        language_code: sankalpamLanguageCode || undefined,
        participant_member_ids: participantIds === null ? undefined : participantIds,
        sankalpa_intent: sankalpaIntent || undefined,
        override_gotram:
          showGotraNakEdit && gotraOverride.trim() ? gotraOverride.trim() : undefined,
        override_birth_nakshatra:
          showGotraNakEdit && nakshatraOverride.trim() ? nakshatraOverride.trim() : undefined,
        // Show the text at once; the audio is asked for below
        with_audio: false,
      })
      if (genId !== generationIdRef.current) return

      const sankalpamData: SankalpamData = response.data
      setSankalpam(sankalpamData)
      textReady = true

      // An older server makes the audio together with the text: use it as it is
      if (sankalpamData.sankalpam_audio_url) {
        setAudioUrl(`${API_BASE_URL}${sankalpamData.sankalpam_audio_url}`)
        setAudioState('ready')
        textReady = false
      } else {
        setAudioUrl(null)
      }
    } catch (error: any) {
      if (genId !== generationIdRef.current) return
      console.error('Error generating sankalpam:', error)
      toast.error(error.response?.data?.detail || 'Failed to generate sankalpam')
      setSankalpam(null)
      setAudioUrl(null)
    } finally {
      if (genId === generationIdRef.current) {
        setSankalpamLoading(false)
        setIsPlaying(false)
        setCurrentLine(0)
        setPlaybackCurrentTime(0)
        setPlaybackDuration(0)
      }
    }
    if (textReady) void loadAudio(sessionId, genId)
  }

  // Ask the server to make the audio for a sankalpam whose text is already on screen
  const loadAudio = async (sessionId: number, genId: number) => {
    setAudioState('loading')
    try {
      const response = await api.post(`/api/sankalpam/session/${sessionId}/audio`, {
        language_code: sankalpamLanguageCode || undefined,
      })
      if (genId !== generationIdRef.current) return
      const url = response.data?.sankalpam_audio_url
      if (url) {
        setAudioUrl(`${API_BASE_URL}${url}`)
        setAudioState('ready')
      } else {
        setAudioState('failed')
      }
    } catch (error) {
      if (genId !== generationIdRef.current) return
      console.error('Error making sankalpam audio:', error)
      setAudioState('failed')
    }
  }

  const stopVisualPlayback = () => {
    if (visualIntervalRef.current) {
      clearInterval(visualIntervalRef.current)
      visualIntervalRef.current = null
    }
  }

  const handleSelectPooja = async (pooja: Pooja) => {
    const genId = ++generationIdRef.current
    stopVisualPlayback()
    setSelectedPooja(pooja)
    setSankalpam(null)
    setAudioUrl(null)
    setAudioState('idle')
    setIsPlaying(false)
    setCurrentLine(0)
    setPlaybackCurrentTime(0)
    setPlaybackDuration(0)

    try {
      const city = location.city?.trim()
      const state = location.state?.trim()
      const country = location.country?.trim()

      const needState = State.getStatesOfCountry(selectedCountryCode || '').length > 0
      if (!city || !country || (needState && !state)) {
        toast.error(needState ? 'Please select Country, State, and City before starting.' : 'Please select Country and City before starting.')
        return
      }

      // Busy from the first click, so a second click does not start a second session
      setSankalpamLoading(true)
      const response = await api.post('/api/pooja/session', {
        pooja_id: pooja.id,
        location_city: city,
        location_state: state,
        location_country: country,
        latitude: location.latitude || null,
        longitude: location.longitude || null,
      })

      if (genId !== generationIdRef.current) return
      await generateSankalpam(response.data.id, genId)
    } catch (error: any) {
      if (genId !== generationIdRef.current) return
      setSankalpamLoading(false)
      if (isNotVerifiedError(error)) {
        setSelectedPooja(null)
        void refreshUser()
        return
      }
      toast.error(error.response?.data?.detail || 'Failed to start pooja session')
    }
  }

  // Sync highlighted line with playback position (audio mode)
  const lines = useMemo(
    () => (sankalpam?.sankalpam_text ? sankalpam.sankalpam_text.split('\n').filter((line: string) => line.trim()) : []),
    [sankalpam]
  )
  useEffect(() => {
    if (!sankalpam || !audioUrl || playbackDuration <= 0 || lines.length === 0) return
    const lineIndex = Math.min(
      lines.length - 1,
      Math.floor((playbackCurrentTime / playbackDuration) * lines.length)
    )
    setCurrentLine(lineIndex)
  }, [sankalpam, audioUrl, playbackDuration, playbackCurrentTime, lines.length])

  const handlePlay = () => {
    if (audioUrl && audioRef.current && sankalpam) {
      audioRef.current.play()
      setIsPlaying(true)
    } else if (sankalpam) {
      // Visual-only: no audio
      if (visualIntervalRef.current) clearInterval(visualIntervalRef.current)
      setIsPlaying(true)
      let lineIndex = currentLine
      visualIntervalRef.current = setInterval(() => {
        if (lineIndex < lines.length - 1) {
          lineIndex++
          setCurrentLine(lineIndex)
        } else {
          if (visualIntervalRef.current) clearInterval(visualIntervalRef.current)
          visualIntervalRef.current = null
          setIsPlaying(false)
        }
      }, 3000)
    }
  }

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
    if (visualIntervalRef.current) {
      clearInterval(visualIntervalRef.current)
      visualIntervalRef.current = null
      setIsPlaying(false)
    }
  }

  const SEEK_SECONDS = 10
  const handleRewind = () => {
    if (audioUrl && audioRef.current) {
      const newTime = Math.max(0, (audioRef.current.currentTime || 0) - SEEK_SECONDS)
      audioRef.current.currentTime = newTime
      setPlaybackCurrentTime(newTime)
    } else if (sankalpam && lines.length > 0) {
      setCurrentLine((prev) => Math.max(0, prev - 1))
    }
  }

  const handleForward = () => {
    if (audioUrl && audioRef.current) {
      const dur = audioRef.current.duration
      const newTime = dur ? Math.min(dur, (audioRef.current.currentTime || 0) + SEEK_SECONDS) : playbackCurrentTime + SEEK_SECONDS
      audioRef.current.currentTime = newTime
      setPlaybackCurrentTime(newTime)
    } else if (sankalpam && lines.length > 0) {
      setCurrentLine((prev) => Math.min(lines.length - 1, prev + 1))
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value)
    if (audioUrl && audioRef.current) {
      audioRef.current.currentTime = value
      setPlaybackCurrentTime(value)
    }
  }

  const onlyOnePooja = poojas.length === 1
  const chosenPooja = poojas.find((p) => p.id === chosenPoojaId) || null
  const placeComplete = Boolean(
    location.city.trim() && location.country.trim() && (!hasStates || location.state.trim())
  )
  const placeText = [location.city, location.state, location.country]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ')
  // The place editor opens by itself when the profile gave no complete place
  const showPlaceEditor = placeEditorOpen || (profileChecked && !placeComplete)
  const livingFamily = (familyMembers || []).filter((m) => !m.is_deceased)
  const L = sankalpamLanguageCode

  // On phones the sankalpam is far below the Start button: bring it into view when a pooja starts,
  // and again when the text arrives (while it is loading the page is often too short to scroll that far)
  useEffect(() => {
    if (selectedPooja && (sankalpamLoading || sankalpam) && sankalpamPanelRef.current) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      sankalpamPanelRef.current.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    }
  }, [sankalpamLoading, sankalpam, selectedPooja])

  if (authLoading || !user) {
    return <div className="page-bg flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="page-bg">
      <SiteHeader labels={{ logout: t('logout', L) }} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {fromCalendar && (
          <Link href="/pooja-calendar" className="gold-link inline-flex items-center gap-1 min-h-[44px] mb-2">
            <span aria-hidden="true">←</span> {t('goBackToCalendar', L)}
          </Link>
        )}

        <header className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-sacred-800">
            {onlyOnePooja && !poojasLoading ? poojas[0].name : t('pageTitle', L)}
          </h1>
          <p className="mt-1 text-stone-600">{t('pageIntro', L)}</p>
        </header>

        <ol className="space-y-5">
          {/* Step 1: where the pooja is done and who takes part */}
          <li>
            <section aria-labelledby="step-1-title" className="sacred-card p-5 sm:p-6">
              <StepHeading n={1} id="step-1-title">
                {t('stepWhereWho', L)}
              </StepHeading>

              <div className="mt-5">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500">{t('placeLabel', L)}</h3>
                {!showPlaceEditor ? (
                  <div className="mt-1 flex flex-wrap items-center gap-x-4">
                    <p className="flex items-center gap-2 text-lg font-medium text-stone-900">
                      <MapPin className="h-5 w-5 shrink-0 text-sacred-600" aria-hidden="true" />
                      {placeText || '…'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setPlaceEditorOpen(true)}
                      className="gold-link min-h-[44px]"
                    >
                      {t('changePlace', L)}
                    </button>
                  </div>
                ) : (
                  <div className="mt-2 space-y-4 rounded-lg border border-cream-300 bg-cream-50 p-4">
                    {profileChecked && !placeComplete && (
                      <p className="text-stone-700">{t('placeMissing', L)}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={getCurrentLocation}
                        disabled={locating}
                        className="outline-btn sm:min-h-[44px] sm:py-2 text-sm disabled:opacity-60"
                      >
                        <LocateFixed className="h-4 w-4" aria-hidden="true" /> {t('getCurrentLocation', L)}
                      </button>
                      <button
                        type="button"
                        onClick={getApproximateLocationFromIP}
                        disabled={locating}
                        className="outline-btn sm:min-h-[44px] sm:py-2 text-sm disabled:opacity-60"
                      >
                        <Globe className="h-4 w-4" aria-hidden="true" /> {t('useApproxLocation', L)}
                      </button>
                    </div>
                    {locating && (
                      <p className="flex items-center gap-2 text-sm text-stone-600" role="status">
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {t('locating', L)}
                      </p>
                    )}

                    {/* Country → (State/Province when the country has them) → City */}
                    <div className={`grid grid-cols-1 gap-4 ${hasStates ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
                      <div>
                        <label htmlFor="place-country" className="block text-sm font-medium text-stone-700 mb-1">
                          {t('country', L)}
                        </label>
                        <Select<{ value: string; label: string }>
                          inputId="place-country"
                          options={Country.getAllCountries().map((c) => ({ value: c.isoCode, label: c.name }))}
                          value={location.country ? { value: selectedCountryCode, label: location.country } : null}
                          onChange={(opt) => {
                            const code = opt?.value ?? ''
                            const name = opt?.label ?? ''
                            setSelectedCountryCode(code)
                            setSelectedStateCode('')
                            setLocation((prev) => ({
                              ...prev,
                              country: name,
                              state: '',
                              city: '',
                              latitude: '',
                              longitude: '',
                            }))
                          }}
                          placeholder={t('selectCountry', L)}
                          isClearable
                          isSearchable
                          styles={placeSelectStyles}
                          className="react-select-container"
                          classNamePrefix="react-select"
                        />
                      </div>
                      {hasStates && (
                        <div>
                          <label htmlFor="place-state" className="block text-sm font-medium text-stone-700 mb-1">
                            {t(getStateLevelLabelKey(selectedCountryCode), L)}
                          </label>
                          <Select<{ value: string; label: string }>
                            inputId="place-state"
                            options={statesForCountry.map((st) => ({ value: st.isoCode, label: st.name }))}
                            value={location.state ? { value: selectedStateCode, label: location.state } : null}
                            onChange={(opt) => {
                              const code = opt?.value ?? ''
                              const name = opt?.label ?? ''
                              setSelectedStateCode(code)
                              setLocation((prev) => ({
                                ...prev,
                                state: name,
                                city: '',
                                latitude: '',
                                longitude: '',
                              }))
                            }}
                            placeholder={t(getStateLevelPlaceholderKey(selectedCountryCode), L)}
                            isClearable
                            isSearchable
                            isDisabled={!selectedCountryCode}
                            styles={placeSelectStyles}
                            className="react-select-container"
                            classNamePrefix="react-select"
                          />
                        </div>
                      )}
                      <div>
                        <label htmlFor="place-city" className="block text-sm font-medium text-stone-700 mb-1">
                          {t('city', L)}
                        </label>
                        <Select<{ value: string; label: string; latitude?: string | null; longitude?: string | null }>
                          inputId="place-city"
                          options={
                            hasStates
                              ? (City.getCitiesOfState(selectedCountryCode, selectedStateCode) || []).map((c) => ({
                                  value: c.name,
                                  label: c.name,
                                  latitude: c.latitude ?? undefined,
                                  longitude: c.longitude ?? undefined,
                                }))
                              : (City.getCitiesOfCountry(selectedCountryCode) || []).map((c) => ({
                                  value: c.name,
                                  label: c.name,
                                  latitude: c.latitude ?? undefined,
                                  longitude: c.longitude ?? undefined,
                                }))
                          }
                          value={location.city ? { value: location.city, label: location.city } : null}
                          onChange={(opt) => {
                            const city = opt?.value ?? ''
                            const lat = (opt?.latitude != null && opt?.latitude !== '') ? String(opt.latitude) : ''
                            const lon = (opt?.longitude != null && opt?.longitude !== '') ? String(opt.longitude) : ''
                            setLocation((prev) => ({
                              ...prev,
                              city,
                              latitude: lat,
                              longitude: lon,
                            }))
                          }}
                          placeholder={t('selectCity', L)}
                          isClearable
                          isSearchable
                          isDisabled={!selectedCountryCode || (hasStates && !selectedStateCode)}
                          styles={placeSelectStyles}
                          className="react-select-container"
                          classNamePrefix="react-select"
                        />
                      </div>
                    </div>

                    {placeComplete && (
                      <button
                        type="button"
                        onClick={() => setPlaceEditorOpen(false)}
                        className="gold-btn sm:min-h-[44px] sm:py-2"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" /> {t('donePlace', L)}
                      </button>
                    )}
                  </div>
                )}
                <p className="mt-1 text-sm text-stone-500">{t('placeHint', L)}</p>
              </div>

              <div className="mt-6">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500">{t('whoTakesPart', L)}</h3>
                <ul className="mt-1">
                  <li className="flex items-center gap-3 min-h-[44px]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-sacred-700 text-white">
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-medium text-stone-900">
                      {t('you', L)}
                      {user.first_name ? ` (${user.first_name})` : ''}
                    </span>
                  </li>
                  {familyMembers === null ? (
                    <li className="text-sm text-stone-500">…</li>
                  ) : (
                    livingFamily.map((m) => (
                      <li key={m.id}>
                        <label
                          htmlFor={`participant-${m.id}`}
                          className="flex items-center gap-3 min-h-[44px] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            id={`participant-${m.id}`}
                            checked={participantIds?.includes(m.id) ?? false}
                            onChange={() => toggleParticipant(m.id)}
                            className="h-5 w-5 shrink-0 rounded border-stone-400 text-sacred-700 focus:ring-gold-500"
                          />
                          <span>
                            <span className="font-medium text-stone-900">{m.name}</span>
                            <span className="text-sm text-stone-500"> ({m.relation})</span>
                          </span>
                        </label>
                      </li>
                    ))
                  )}
                </ul>
                {familyMembers !== null && livingFamily.length === 0 && (
                  <Link href="/family" className="gold-link inline-flex min-h-[44px] items-center text-sm">
                    {t('addFamily', L)}
                  </Link>
                )}
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-x-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
                    {t('gotraNakshatraSection', L)}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowGotraNakEdit((open) => {
                        const next = !open
                        if (next && user) {
                          setGotraOverride(user.gotram || '')
                          setNakshatraOverride(user.birth_nakshatra || '')
                        }
                        return next
                      })
                    }}
                    aria-expanded={showGotraNakEdit}
                    className="gold-link min-h-[44px] text-sm"
                  >
                    {t('editRitualDetails', L)}
                  </button>
                </div>
                {!showGotraNakEdit ? (
                  <p className="break-words text-stone-900">
                    <span className="font-medium">{user.gotram || '—'}</span>
                    {user.birth_nakshatra ? <span className="text-stone-600"> · {user.birth_nakshatra}</span> : null}
                    {user.birth_rashi ? <span className="text-stone-600"> · {user.birth_rashi}</span> : null}
                  </p>
                ) : (
                  <div className="mt-1 grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="override-gotra" className="block text-sm font-medium text-stone-700 mb-1">
                        {t('gotraLabel', L)}
                      </label>
                      <input
                        id="override-gotra"
                        type="text"
                        value={gotraOverride}
                        onChange={(e) => setGotraOverride(e.target.value)}
                        className="sacred-input"
                        placeholder={user.gotram || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor="override-nakshatra" className="block text-sm font-medium text-stone-700 mb-1">
                        {t('nakshatraLabel', L)}
                      </label>
                      <input
                        id="override-nakshatra"
                        type="text"
                        value={nakshatraOverride}
                        onChange={(e) => setNakshatraOverride(e.target.value)}
                        className="sacred-input"
                        placeholder={user.birth_nakshatra || ''}
                      />
                    </div>
                  </div>
                )}
                {!isSankalpaProfileReady(user) && (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                    {t('profileIncompleteBadge', L)}{' '}
                    <Link href="/profile" className="gold-link">
                      {t('openProfile', L)}
                    </Link>
                  </p>
                )}
              </div>
            </section>
          </li>

          {/* Step 2: language of the sankalpam (chosen from the profile) */}
          <li>
            <section aria-labelledby="step-2-title" className="sacred-card p-5 sm:p-6">
              <StepHeading n={2} id="step-2-title">
                {t('sankalpamLanguage', L)}
              </StepHeading>
              <label htmlFor="sankalpam-language" className="sr-only">
                {t('language', L)}
              </label>
              <select
                id="sankalpam-language"
                value={L}
                onChange={(e) => setSankalpamLanguageCode(e.target.value)}
                className="sacred-input mt-4 max-w-sm"
              >
                {SANKALPAM_LANGUAGES.map(({ code, label, native }) => (
                  <option key={code} value={code}>
                    {native === label ? label : `${native} (${label})`}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm text-stone-500">{t('languageDesc', L)}</p>
            </section>
          </li>

          {/* Step 3: choose the pooja (when there is more than one) and start */}
          <li>
            <section aria-labelledby="step-3-title" className="sacred-card p-5 sm:p-6">
              <StepHeading n={3} id="step-3-title">
                {t('stepStart', L)}
              </StepHeading>

              {poojasLoading ? (
                <p className="mt-4 flex items-center gap-2 text-stone-600" role="status">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading...
                </p>
              ) : poojas.length === 0 ? (
                <p className="mt-4 text-stone-700">{t('noPoojasForLang', L)}</p>
              ) : (
                <>
                  {onlyOnePooja ? (
                    <div className="mt-4">
                      <p className="text-lg font-semibold text-stone-900">{poojas[0].name}</p>
                      {poojas[0].description && <p className="text-stone-600">{poojas[0].description}</p>}
                      {poojas[0].duration_minutes ? (
                        <p className="text-sm text-stone-500">
                          {t('duration', L)}: {poojas[0].duration_minutes} {t('minutes', L)}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <fieldset className="mt-4">
                      <legend className="font-semibold text-stone-900">{t('selectAPooja', L)}</legend>
                      <p className="text-sm text-stone-500">{t('poojaListDesc', L)}</p>
                      <div className="mt-3 space-y-2">
                        {poojas.map((pooja) => (
                          <label
                            key={pooja.id}
                            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 sm:p-4 transition-colors ${
                              chosenPoojaId === pooja.id
                                ? 'border-gold-600 bg-cream-100 ring-1 ring-gold-500'
                                : 'border-cream-300 hover:bg-cream-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name="pooja-choice"
                              value={pooja.id}
                              checked={chosenPoojaId === pooja.id}
                              onChange={() => setChosenPoojaId(pooja.id)}
                              className="mt-0.5 h-5 w-5 shrink-0 border-stone-400 text-sacred-700 focus:ring-gold-500"
                            />
                            <span>
                              <span className="block font-semibold text-stone-900">{pooja.name}</span>
                              {pooja.description && (
                                <span className="block text-sm text-stone-600">{pooja.description}</span>
                              )}
                              {pooja.duration_minutes ? (
                                <span className="block text-xs text-stone-500">
                                  {t('duration', L)}: {pooja.duration_minutes} {t('minutes', L)}
                                </span>
                              ) : null}
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}

                  {/* Only the Telugu sankalpam uses the purpose; elsewhere it would change nothing */}
                  {L === 'te' && (
                  <div className="mt-5">
                    <label htmlFor="sankalpa-intent" className="block text-sm font-medium text-stone-700 mb-1">
                      {t('sankalpaIntentLabel', L)}
                    </label>
                    <select
                      id="sankalpa-intent"
                      value={sankalpaIntent}
                      onChange={(e) => setSankalpaIntent(e.target.value)}
                      className="sacred-input max-w-sm"
                    >
                      <option value="general">{t('intentGeneral', L)}</option>
                      <option value="health">{t('intentHealth', L)}</option>
                      <option value="wealth">{t('intentWealth', L)}</option>
                      <option value="papam">{t('intentPapam', L)}</option>
                      <option value="business">{t('intentBusiness', L)}</option>
                    </select>
                  </div>
                  )}

                  {/* The "Preparation guide" and "Full materials list" pages are still empty, so no links to them yet */}
                  <div className="mt-5 rounded-lg border border-cream-300 bg-cream-50 p-4">
                    <h3 className="font-semibold text-sacred-800">{t('poojaPreparationTitle', L)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-stone-700">{t('poojaPreparationBody', L)}</p>
                  </div>

                  {needsVerification ? (
                    <div
                      role="status"
                      className="mt-5 rounded-lg border-2 border-gold-500 bg-cream-100 p-4 sm:p-5"
                    >
                      <h3 className="flex items-center gap-2 text-lg font-bold text-sacred-800">
                        <ShieldCheck className="h-6 w-6 shrink-0 text-gold-700" aria-hidden="true" />
                        {t('verifyNeededTitle', L)}
                      </h3>
                      <p className="mt-1 text-stone-700">{t('verifyNeededBody', L)}</p>
                      <Link href={verifyLink} className="gold-btn mt-4 w-full sm:w-auto text-lg">
                        {t('verifyNow', L)}
                      </Link>
                    </div>
                  ) : (
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => chosenPooja && handleSelectPooja(chosenPooja)}
                      disabled={!chosenPooja || !placeComplete || sankalpamLoading}
                      className="gold-btn w-full sm:w-auto text-lg disabled:opacity-60"
                    >
                      {sankalpamLoading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
                      {t('startThePooja', L)}
                    </button>
                    {!placeComplete ? (
                      <p className="mt-2 text-sm text-stone-600">{t('placeMissing', L)}</p>
                    ) : !chosenPooja ? (
                      <p className="mt-2 text-sm text-stone-600">{t('choosePoojaFirst', L)}</p>
                    ) : null}
                  </div>
                  )}
                </>
              )}
            </section>
          </li>
        </ol>

        {selectedPooja && (
          <section
            ref={sankalpamPanelRef}
            aria-labelledby="sankalpam-title"
            className="sacred-card mt-6 scroll-mt-4 p-5 sm:p-8"
          >
            <div className="mb-4 text-center">
              <h2 id="sankalpam-title" className="font-display text-2xl sm:text-3xl font-bold text-sacred-800 mb-2">
                {selectedPooja.name}: {t('sankalpam', sankalpamLanguageCode)}
              </h2>
              {sankalpam && (
                <p className="text-gray-600">
                  {t('nearbyRiver', sankalpamLanguageCode)}: {sankalpam.nearby_river}
                </p>
              )}
            </div>

            {sankalpamLoading && (
              <div role="status" className="mb-4 flex flex-col items-center text-center">
                <Loader2 className="h-10 w-10 animate-spin text-gold-600" aria-hidden="true" />
                <p className="mt-3 text-stone-600">{t('generatingSankalpam', sankalpamLanguageCode)}</p>
              </div>
            )}

            {sankalpam && (
              <>
                <div className="mb-6">
                  {audioUrl && (
                    <audio
                      ref={audioRef}
                      src={audioUrl}
                      preload="auto"
                      onTimeUpdate={() => {
                        if (audioRef.current) setPlaybackCurrentTime(audioRef.current.currentTime)
                      }}
                      onLoadedMetadata={() => {
                        if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
                          setPlaybackDuration(audioRef.current.duration)
                        }
                      }}
                      onEnded={() => {
                        setIsPlaying(false)
                        setPlaybackCurrentTime(0)
                        setCurrentLine(0)
                      }}
                    />
                  )}

                  {/* Progress bar (seekable when audio; visual-only progress when no audio) */}
                  <div className="max-w-2xl mx-auto mb-4">
                    {audioUrl ? (
                      <>
                        <input
                          type="range"
                          min={0}
                          max={playbackDuration || 100}
                          step={0.1}
                          value={playbackCurrentTime}
                          onChange={handleSeek}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>{formatTime(playbackCurrentTime)}</span>
                          <span>{formatTime(playbackDuration)}</span>
                        </div>
                      </>
                    ) : (
                      lines.length > 0 && (
                        <>
                          <div className="w-full h-2 bg-gray-200 rounded-lg overflow-hidden">
                            <div
                              className="h-full bg-amber-600 transition-all duration-300"
                              style={{ width: `${(currentLine / (lines.length - 1 || 1)) * 100}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>{currentLine + 1} / {lines.length}</span>
                          </div>
                        </>
                      )
                    )}
                  </div>

                  {/* Playback controls: Rewind | Play/Pause | Forward */}
                  <div className="flex justify-center items-center gap-3 flex-wrap">
                    <button
                      type="button"
                      onClick={handleRewind}
                      disabled={!sankalpam || audioState === 'loading'}
                      className="p-3 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      title={t('rewind', sankalpamLanguageCode)}
                    >
                      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M8.445 14.832A1 1 0 0010 14v-2.798l5.445 3.63A1 1 0 0017 15V5a1 1 0 00-1.555-.832L10 7.798V5a1 1 0 00-1.555-.832l-6 4a1 1 0 000 1.664l6 4z" />
                      </svg>
                    </button>

                    {isPlaying ? (
                      <button
                        type="button"
                        onClick={handlePause}
                        className="p-4 rounded-full bg-amber-600 text-white hover:bg-amber-700 text-lg font-medium flex items-center gap-2"
                      >
                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {t('pause', sankalpamLanguageCode)}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handlePlay}
                        disabled={!sankalpam || audioState === 'loading'}
                        className="p-4 rounded-full bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50 text-lg font-medium flex items-center gap-2"
                      >
                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                        </svg>
                        {t('playSankalpam', sankalpamLanguageCode)}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleForward}
                      disabled={!sankalpam || audioState === 'loading'}
                      className="p-3 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      title={t('forward', sankalpamLanguageCode)}
                    >
                      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L10 11.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 0010 6v2.798l-5.445-3.63z" />
                      </svg>
                    </button>
                  </div>

                  <p role="status" className="mt-3 flex min-h-[1.5rem] items-center justify-center gap-2 text-center text-sm text-stone-600">
                    {audioState === 'loading' && (
                      <>
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-gold-600" aria-hidden="true" />
                        {t('audioPreparing', sankalpamLanguageCode)}
                      </>
                    )}
                    {audioState === 'failed' && t('audioUnavailable', sankalpamLanguageCode)}
                  </p>
                </div>

                <div className="bg-amber-50 rounded-lg p-6 min-h-[300px] max-h-[600px] overflow-y-auto">
                  <AnimatePresence mode="wait">
                    {sankalpam.sankalpam_text
                      .split('\n')
                      .filter(line => line.trim())
                      .map((line, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{
                            opacity: currentLine === index ? 1 : 0.5,
                            y: 0,
                            scale: currentLine === index ? 1.05 : 1,
                          }}
                          transition={{ duration: 0.5 }}
                          className={`mb-3 text-lg ${
                            currentLine === index
                              ? 'text-amber-900 font-semibold bg-amber-200 p-2 rounded'
                              : 'text-gray-700'
                          }`}
                        >
                          {renderLineWithNameHighlights(line, sankalpam.highlight_names || [])}
                        </motion.div>
                      ))}
                  </AnimatePresence>
                </div>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  )
}

/** Numbered heading for the three steps (the list itself gives the number to screen readers). */
function StepHeading({ n, id, children }: { n: number; id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="flex items-center gap-3 text-xl sm:text-2xl font-bold text-stone-900">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sacred-800 text-base font-bold text-gold-300"
      >
        {n}
      </span>
      {children}
    </h2>
  )
}

