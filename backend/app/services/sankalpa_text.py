# -*- coding: utf-8 -*-
"""
Sankalpam text in the traditional order, in Telugu script or Devanagari, and from there in
the script of every other language the site offers (see to_script).

One builder for every pooja and every language, so the words are the same everywhere:

    invocation
    mamopātta ... śrī parameśvara prītyartham ... śubhe śobhane muhūrte
    ādya brahmaṇaḥ dvitīya parārdhe ... aṣṭāviṃśatitame kaliyuge prathama pāde
    jambūdvīpe bharatavarṣe bharatakhaṇḍe, <city> nagare, <river> tīre
    asmin vartamāna vyāvahārika cāndramānena
    <samvatsara> nāma saṃvatsare, <ayana>, <ritu> ṛtau, <masa> māse, <paksha> pakṣe,
    <tithi> tithau, <vara> vāsare, <nakshatra> nakṣatre, <yoga> yoge, <karana> karaṇe,
    evaṃ guṇa viśeṣaṇa viśiṣṭāyāṃ śubhatithau
    śrīmataḥ <gotra> gotrasya, <nakshatra> nakṣatre <rashi> rāśau jātasya, <name> nāmadheyasya,
    dharmapatnī sametasya, <family> sahitasya, mama sakuṭumbasya,
    <intent>, dharmārtha kāma mokṣa caturvidha phala puruṣārtha siddhyartham
    <deity> prītyartham, yathāśakti ... ṣoḍaśopacāra pūjāṃ kariṣye

All calendar values come from app.services.panchang_calendar (computed, never guessed).
Status: draft, to be checked by a pandit before it is called final (see docs/sankalpam-accuracy.md).

The sankalpam is said in Sanskrit, so a language other than Telugu, Hindi, Sanskrit or Marathi
gets the same Sanskrit words in its own script: English in IAST (Roman letters with marks),
Kannada, Malayalam, Tamil, Gujarati, Bengali, Odia and Gurmukhi by transliteration
(RULEBOOK section 5: the Sanskrit stays the same, only the script changes). Names typed in
English stay as typed in the English text. These scripts are made by the computer: someone who
reads that script checks them before they are called final.
"""

from __future__ import annotations

import re
from collections import OrderedDict
from typing import Any, Dict, List, Optional, Tuple

TE = "te"
DEV = "dev"


def script_for(lang: Optional[str]) -> str:
    """te -> Telugu script; hi, sa and anything else -> Devanagari."""
    return TE if (lang or "").strip().lower() in ("te", "telugu") else DEV


# ---------------------------------------------------------------------------
# Calendar words, in the same order as the index lists of panchang_calendar
# ---------------------------------------------------------------------------

SAMVATSARA = {
    TE: [
        "ప్రభవ", "విభవ", "శుక్ల", "ప్రమోదూత", "ప్రజోత్పత్తి", "ఆంగీరస", "శ్రీముఖ", "భావ", "యువ", "ధాత",
        "ఈశ్వర", "బహుధాన్య", "ప్రమాథి", "విక్రమ", "వృష", "చిత్రభాను", "స్వభాను", "తారణ", "పార్థివ", "వ్యయ",
        "సర్వజిత్", "సర్వధారి", "విరోధి", "వికృతి", "ఖర", "నందన", "విజయ", "జయ", "మన్మథ", "దుర్ముఖి",
        "హేవిళంబి", "విళంబి", "వికారి", "శార్వరి", "ప్లవ", "శుభకృత్", "శోభకృత్", "క్రోధి", "విశ్వావసు", "పరాభవ",
        "ప్లవంగ", "కీలక", "సౌమ్య", "సాధారణ", "విరోధికృత్", "పరీధావి", "ప్రమాదీచ", "ఆనంద", "రాక్షస", "నల",
        "పింగళ", "కాళయుక్తి", "సిద్ధార్థి", "రౌద్రి", "దుర్మతి", "దుందుభి", "రుధిరోద్గారి", "రక్తాక్షి", "క్రోధన", "అక్షయ",
    ],
    DEV: [
        "प्रभव", "विभव", "शुक्ल", "प्रमोद", "प्रजापति", "अङ्गिरा", "श्रीमुख", "भाव", "युव", "धाता",
        "ईश्वर", "बहुधान्य", "प्रमाथी", "विक्रम", "वृष", "चित्रभानु", "सुभानु", "तारण", "पार्थिव", "व्यय",
        "सर्वजित्", "सर्वधारी", "विरोधी", "विकृति", "खर", "नन्दन", "विजय", "जय", "मन्मथ", "दुर्मुख",
        "हेमलम्बी", "विलम्बी", "विकारी", "शार्वरी", "प्लव", "शुभकृत्", "शोभकृत्", "क्रोधी", "विश्वावसु", "पराभव",
        "प्लवङ्ग", "कीलक", "सौम्य", "साधारण", "विरोधकृत्", "परिधावी", "प्रमादी", "आनन्द", "राक्षस", "नल",
        "पिङ्गल", "कालयुक्त", "सिद्धार्थी", "रौद्र", "दुर्मति", "दुन्दुभि", "रुधिरोद्गारी", "रक्ताक्षी", "क्रोधन", "अक्षय",
    ],
}

MASA = {
    TE: ["చైత్ర", "వైశాఖ", "జ్యేష్ఠ", "ఆషాఢ", "శ్రావణ", "భాద్రపద", "ఆశ్వయుజ", "కార్తీక", "మార్గశిర", "పుష్య", "మాఘ", "ఫాల్గుణ"],
    DEV: ["चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ", "श्रावण", "भाद्रपद", "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"],
}
ADHIKA = {TE: "అధిక", DEV: "अधिक"}
NIJA = {TE: "నిజ", DEV: "निज"}

# Ritu in the locative: "vasanta ṛtau", but śarad + ṛtau joins to "śaradṛtau"
RITU_LOC = {
    TE: ["వసంత ఋతౌ", "గ్రీష్మ ఋతౌ", "వర్ష ఋతౌ", "శరదృతౌ", "హేమంత ఋతౌ", "శిశిర ఋతౌ"],
    DEV: ["वसन्त ऋतौ", "ग्रीष्म ऋतौ", "वर्षा ऋतौ", "शरदृतौ", "हेमन्त ऋतौ", "शिशिर ऋतौ"],
}

AYANA = {
    TE: {"Uttarayana": "ఉత్తరాయణే", "Dakshinayana": "దక్షిణాయనే"},
    DEV: {"Uttarayana": "उत्तरायणे", "Dakshinayana": "दक्षिणायने"},
}

PAKSHA = {
    TE: {"Shukla": "శుక్ల", "Krishna": "కృష్ణ"},
    DEV: {"Shukla": "शुक्ल", "Krishna": "कृष्ण"},
}

# Tithi in the locative, by tithi number within the paksha (1..14), then Purnima, Amavasya
TITHI_LOC = {
    TE: [
        "ప్రథమాయాం", "ద్వితీయాయాం", "తృతీయాయాం", "చతుర్థ్యాం", "పంచమ్యాం", "షష్ఠ్యాం", "సప్తమ్యాం",
        "అష్టమ్యాం", "నవమ్యాం", "దశమ్యాం", "ఏకాదశ్యాం", "ద్వాదశ్యాం", "త్రయోదశ్యాం", "చతుర్దశ్యాం",
        "పూర్ణిమాయాం", "అమావాస్యాయాం",
    ],
    DEV: [
        "प्रथमायां", "द्वितीयायां", "तृतीयायां", "चतुर्थ्यां", "पञ्चम्यां", "षष्ठ्यां", "सप्तम्यां",
        "अष्टम्यां", "नवम्यां", "दशम्यां", "एकादश्यां", "द्वादश्यां", "त्रयोदश्यां", "चतुर्दश्यां",
        "पूर्णिमायां", "अमावास्यायां",
    ],
}

# Sunday first, like panchang_calendar.VARA_NAMES
VASARA = {
    TE: ["భాను వాసరే", "ఇందు వాసరే", "భౌమ వాసరే", "సౌమ్య వాసరే", "గురు వాసరే", "భృగు వాసరే", "స్థిర వాసరే"],
    DEV: ["रविवासरे", "सोमवासरे", "भौमवासरे", "बुधवासरे", "गुरुवासरे", "शुक्रवासरे", "शनिवासरे"],
}

NAKSHATRA = {
    TE: [
        "అశ్విని", "భరణి", "కృత్తికా", "రోహిణి", "మృగశిర", "ఆర్ద్రా", "పునర్వసు", "పుష్య", "ఆశ్లేషా",
        "మఘా", "పూర్వఫల్గుని", "ఉత్తరఫల్గుని", "హస్త", "చిత్రా", "స్వాతి", "విశాఖా", "అనూరాధా", "జ్యేష్ఠా",
        "మూల", "పూర్వాషాఢా", "ఉత్తరాషాఢా", "శ్రవణ", "ధనిష్ఠా", "శతభిష", "పూర్వాభాద్ర", "ఉత్తరాభాద్ర", "రేవతి",
    ],
    DEV: [
        "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "आश्लेषा",
        "मघा", "पूर्वफाल्गुनी", "उत्तरफाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा",
        "मूल", "पूर्वाषाढा", "उत्तराषाढा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वभाद्रपदा", "उत्तरभाद्रपदा", "रेवती",
    ],
}

YOGA = {
    TE: [
        "విష్కంభ", "ప్రీతి", "ఆయుష్మాన్", "సౌభాగ్య", "శోభన", "అతిగండ", "సుకర్మ", "ధృతి", "శూల", "గండ",
        "వృద్ధి", "ధ్రువ", "వ్యాఘాత", "హర్షణ", "వజ్ర", "సిద్ధి", "వ్యతీపాత", "వరీయాన్", "పరిఘ", "శివ",
        "సిద్ధ", "సాధ్య", "శుభ", "శుక్ల", "బ్రహ్మ", "ఐంద్ర", "వైధృతి",
    ],
    DEV: [
        "विष्कम्भ", "प्रीति", "आयुष्मान्", "सौभाग्य", "शोभन", "अतिगण्ड", "सुकर्म", "धृति", "शूल", "गण्ड",
        "वृद्धि", "ध्रुव", "व्याघात", "हर्षण", "वज्र", "सिद्धि", "व्यतीपात", "वरीयान्", "परिघ", "शिव",
        "सिद्ध", "साध्य", "शुभ", "शुक्ल", "ब्रह्म", "ऐन्द्र", "वैधृति",
    ],
}

_KARANA_EN = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti", "Shakuni", "Chatushpada", "Naga", "Kimstughna"]
KARANA = {
    TE: ["బవ", "బాలవ", "కౌలవ", "తైతుల", "గరజ", "వణిజ", "విష్టి", "శకుని", "చతుష్పాత్", "నాగ", "కింస్తుఘ్న"],
    DEV: ["बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि", "शकुनि", "चतुष्पद", "नाग", "किंस्तुघ्न"],
}

RASHI = {
    TE: ["మేష", "వృషభ", "మిథున", "కర్కాటక", "సింహ", "కన్యా", "తులా", "వృశ్చిక", "ధను", "మకర", "కుంభ", "మీన"],
    DEV: ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुम्भ", "मीन"],
}

# English spellings people type (and the western sign names) -> index
_NAKSHATRA_ALIASES = {
    "ashwini": 0, "aswini": 0, "asvini": 0, "bharani": 1, "krittika": 2, "kritika": 2, "kruthika": 2, "karthika": 2,
    "rohini": 3, "mrigashira": 4, "mrigasira": 4, "mrigashirsha": 4, "mrigasirsha": 4, "ardra": 5, "arudra": 5,
    "punarvasu": 6, "pushya": 7, "pushyami": 7, "ashlesha": 8, "aslesha": 8, "magha": 9, "makha": 9,
    "purvaphalguni": 10, "poorvaphalguni": 10, "pubba": 10, "uttaraphalguni": 11, "uttara": 11, "hasta": 12,
    "chitra": 13, "chitta": 13, "swati": 14, "svati": 14, "vishakha": 15, "visakha": 15, "anuradha": 16,
    "jyeshtha": 17, "jyestha": 17, "jyeshta": 17, "mula": 18, "moola": 18, "purvaashadha": 19, "purvashadha": 19,
    "poorvashada": 19, "uttaraashadha": 20, "uttarashadha": 20, "uttarashada": 20, "shravana": 21, "sravana": 21,
    "shravanam": 21, "dhanishta": 22, "dhanishtha": 22, "shatabhisha": 23, "satabhisha": 23, "shatabhishak": 23,
    "purvabhadrapada": 24, "poorvabhadra": 24, "purvabhadra": 24, "uttarabhadrapada": 25, "uttarabhadra": 25,
    "revati": 26,
}
_RASHI_ALIASES = {
    "mesha": 0, "mesham": 0, "aries": 0, "vrishabha": 1, "vrishabham": 1, "vrushabha": 1, "taurus": 1,
    "mithuna": 2, "mithunam": 2, "gemini": 2, "karka": 3, "karkataka": 3, "karkatakam": 3, "kataka": 3,
    "cancer": 3, "simha": 4, "simham": 4, "leo": 4, "kanya": 5, "virgo": 5, "tula": 6, "thula": 6,
    "libra": 6, "vrishchika": 7, "vrischika": 7, "vrishchikam": 7, "scorpio": 7, "dhanu": 8, "dhanus": 8,
    "dhanussu": 8, "sagittarius": 8, "makara": 9, "makaram": 9, "capricorn": 9, "kumbha": 10, "kumbham": 10,
    "aquarius": 10, "meena": 11, "meenam": 11, "mina": 11, "pisces": 11,
}


def _key(text: Any) -> str:
    return re.sub(r"[^a-z]", "", str(text or "").lower())


def _has_latin(text: str) -> bool:
    return bool(re.search(r"[A-Za-z]", text or ""))


def nakshatra_word(value: Any, script: str) -> str:
    """A birth or day nakshatra given in English (or already in the script) -> the script's word."""
    s = str(value or "").strip()
    if not s:
        return ""
    if not _has_latin(s):
        return s
    idx = _NAKSHATRA_ALIASES.get(_key(s))
    return NAKSHATRA[script][idx] if idx is not None else latin_to_script(s, script)


def rashi_word(value: Any, script: str) -> str:
    """A rashi in English (Mesha, Aries) or Telugu nominative (మకరం) -> stem for 'X rāśau'."""
    s = str(value or "").strip()
    if not s:
        return ""
    if not _has_latin(s):
        if script == TE and s.endswith("ం"):
            s = s[:-1]
        return s
    idx = _RASHI_ALIASES.get(_key(s))
    return RASHI[script][idx] if idx is not None else latin_to_script(s, script)


# ---------------------------------------------------------------------------
# Names: English spelling -> Telugu or Devanagari
# ---------------------------------------------------------------------------

_CURATED_NAMES = {
    TE: {
        "mahesh": "మహేష్", "chada": "చాద", "polisetla": "పోలిసేట్ల", "polishetla": "పోలిసేట్ల",
        "datta": "దత్త", "mahita": "మహిత", "radha": "రాధ", "madhavi": "మాధవి", "putnala": "పుట్నాల",
        "rama": "రామ", "sita": "సీత", "lakshmi": "లక్ష్మి", "krishna": "కృష్ణ", "venkata": "వెంకట",
        "venkat": "వెంకట్", "srinivas": "శ్రీనివాస్", "srinivasa": "శ్రీనివాస", "rao": "రావు",
        "reddy": "రెడ్డి", "naidu": "నాయుడు", "sharma": "శర్మ", "shastri": "శాస్త్రి", "sastry": "శాస్త్రి",
        "karimnagar": "కరీంనగర్", "hyderabad": "హైదరాబాద్", "telangana": "తెలంగాణ",
        "richmond": "రిచ్మండ్", "india": "భారతదేశం", "hari": "హరి",
        # Common names whose English spelling hides a long vowel or a retroflex letter
        "kumar": "కుమార్", "prasad": "ప్రసాద్", "rajesh": "రాజేష్", "raj": "రాజ్", "raju": "రాజు",
        "anand": "ఆనంద్", "kiran": "కిరణ్", "murthy": "మూర్తి", "murty": "మూర్తి", "pandey": "పాండే",
        "rani": "రాణి", "lakshman": "లక్ష్మణ్", "narayan": "నారాయణ్", "narayana": "నారాయణ",
        "gopal": "గోపాల్", "ganesh": "గణేష్", "venkatesh": "వెంకటేష్", "sai": "సాయి", "balaji": "బాలాజీ",
        "nagaraj": "నాగరాజ్", "aditya": "ఆదిత్య",
        "annapurna": "అన్నపూర్ణ", "annapoorna": "అన్నపూర్ణ", "kavya": "కావ్య", "kaavya": "కావ్య",
        "usha": "ఉష", "asha": "ఆశ", "sunita": "సునీత", "gita": "గీత", "radhika": "రాధిక",
        "shanti": "శాంతి", "parvati": "పార్వతి", "saraswati": "సరస్వతి", "swati": "స్వాతి",
        "pushpa": "పుష్ప", "bhavani": "భవాని", "janaki": "జానకి", "mala": "మాల", "devi": "దేవి",
        "kumari": "కుమారి", "rakesh": "రాకేష్", "kishore": "కిషోర్", "kishor": "కిషోర్",
        "prakash": "ప్రకాష్", "akash": "ఆకాష్", "aakash": "ఆకాష్", "vikas": "వికాస్", "rahul": "రాహుల్",
        "vishal": "విశాల్", "sunil": "సునీల్", "sudhir": "సుధీర్", "ashish": "ఆశిష్", "ram": "రామ్",
        "shyam": "శ్యామ్", "singh": "సింగ్", "yadav": "యాదవ్", "tiwari": "తివారీ", "agarwal": "అగర్వాల్",
        "chauhan": "చౌహాన్", "thakur": "ఠాకూర్", "arun": "అరుణ్", "verma": "వర్మ", "joshi": "జోషి",
        "patel": "పటేల్",
        # Rivers (for "<river> nadī tīre")
        "godavari": "గోదావరి", "ganga": "గంగా", "ganges": "గంగా", "yamuna": "యమునా", "kaveri": "కావేరీ",
        "cauvery": "కావేరీ", "narmada": "నర్మదా", "musi": "మూసీ", "tungabhadra": "తుంగభద్రా",
    },
    DEV: {
        "mahesh": "महेश", "krishna": "कृष्ण", "lakshmi": "लक्ष्मी", "srinivas": "श्रीनिवास",
        "srinivasa": "श्रीनिवास", "venkata": "वेंकट", "venkat": "वेंकट", "reddy": "रेड्डी", "rao": "राव",
        "sharma": "शर्मा", "shastri": "शास्त्री", "sita": "सीता", "radha": "राधा", "rama": "राम",
        "hyderabad": "हैदराबाद", "india": "भारत", "hari": "हरि",
        "kumar": "कुमार", "prasad": "प्रसाद", "rajesh": "राजेश", "raj": "राज", "raju": "राजू",
        "anand": "आनंद", "kiran": "किरण", "murthy": "मूर्ति", "murty": "मूर्ति", "pandey": "पांडे",
        "rani": "रानी", "lakshman": "लक्ष्मण", "narayan": "नारायण", "narayana": "नारायण",
        "gopal": "गोपाल", "ganesh": "गणेश", "venkatesh": "वेंकटेश", "sai": "साई", "balaji": "बालाजी",
        "nagaraj": "नागराज", "aditya": "आदित्य",
        "annapurna": "अन्नपूर्णा", "annapoorna": "अन्नपूर्णा", "kavya": "काव्या", "kaavya": "काव्या",
        "usha": "उषा", "asha": "आशा", "sunita": "सुनीता", "gita": "गीता", "radhika": "राधिका",
        "shanti": "शान्ति", "parvati": "पार्वती", "saraswati": "सरस्वती", "swati": "स्वाति",
        "aarti": "आरती", "arti": "आरती", "pushpa": "पुष्पा", "bhavani": "भवानी", "janaki": "जानकी",
        "mala": "माला", "gauri": "गौरी", "devi": "देवी", "kumari": "कुमारी", "anjali": "अंजलि",
        "rakesh": "राकेश", "shankar": "शंकर", "kishore": "किशोर", "kishor": "किशोर",
        "prakash": "प्रकाश", "akash": "आकाश", "aakash": "आकाश", "vikas": "विकास", "rahul": "राहुल",
        "vishal": "विशाल", "sunil": "सुनील", "sudhir": "सुधीर", "ashish": "आशीष", "ram": "राम",
        "shyam": "श्याम", "sanjay": "संजय", "singh": "सिंह", "yadav": "यादव", "tiwari": "तिवारी",
        "shah": "शाह", "agarwal": "अग्रवाल", "aggarwal": "अग्रवाल", "chauhan": "चौहान", "thakur": "ठाकुर",
        "arun": "अरुण", "verma": "वर्मा", "joshi": "जोशी", "patel": "पटेल",
    },
}

# Gotras: one spelling key -> (Telugu, Devanagari)
_GOTRAS = {
    "bharadwaja": ("భారద్వాజ", "भारद्वाज"),
    "kashyapa": ("కాశ్యప", "काश्यप"),
    "vasishtha": ("వసిష్ఠ", "वसिष्ठ"),
    "vishwamitra": ("విశ్వామిత్ర", "विश्वामित्र"),
    "gautama": ("గౌతమ", "गौतम"),
    "atreya": ("ఆత్రేయ", "आत्रेय"),
    "jamadagni": ("జమదగ్ని", "जमदग्नि"),
    "agastya": ("అగస్త్య", "अगस्त्य"),
    "kaundinya": ("కౌండిన్య", "कौण्डिन्य"),
    "srivatsa": ("శ్రీవత్స", "श्रीवत्स"),
    "harita": ("హరిత", "हरित"),
    "kaushika": ("కౌశిక", "कौशिक"),
    "shandilya": ("శాండిల్య", "शाण्डिल्य"),
    "maudgalya": ("మౌద్గల్య", "मौद्गल्य"),
    "parashara": ("పరాశర", "पराशर"),
    "bhargava": ("భార్గవ", "भार्गव"),
    "angirasa": ("ఆంగీరస", "आङ्गिरस"),
    "kapila": ("కపిల", "कपिल"),
    "garga": ("గార్గ్య", "गर्ग"),
    "vatsa": ("వత్స", "वत्स"),
    "shatamarshana": ("శఠమర్షణ", "शठमर्षण"),
    "kutsa": ("కుత్స", "कुत्स"),
    "upamanyu": ("ఉపమన్యు", "उपमन्यु"),
    "kanva": ("కణ్వ", "कण्व"),
    "naidhruva": ("నైధ్రువ", "नैध्रुव"),
    "dhananjaya": ("ధనంజయ", "धनञ्जय"),
    "pourukutsa": ("పౌరుకుత్స", "पौरुकुत्स"),
    "vadhula": ("వాధూల", "वाधूल"),
    "haritasa": ("హరితస", "हरितस"),
}
_GOTRA_VARIANTS = {
    "bharadwaj": "bharadwaja", "bharadvaja": "bharadwaja", "bharadvaj": "bharadwaja", "bhardwaj": "bharadwaja",
    "bharadhwaja": "bharadwaja", "bharathwaja": "bharadwaja", "bharatwaja": "bharadwaja",
    "kashyap": "kashyapa", "kasyapa": "kashyapa", "kasyap": "kashyapa", "kaashyapa": "kashyapa",
    "vasishta": "vasishtha", "vashishtha": "vasishtha", "vashisht": "vasishtha", "vasista": "vasishtha",
    "vashista": "vasishtha", "vasishth": "vasishtha",
    "vishvamitra": "vishwamitra", "viswamitra": "vishwamitra", "vishwamitr": "vishwamitra",
    "gautam": "gautama", "gowtama": "gautama", "goutama": "gautama", "gotama": "gautama", "goutam": "gautama",
    "atri": "atreya", "athreya": "atreya", "atreyasa": "atreya",
    "jamadagnya": "jamadagni", "jamdagni": "jamadagni",
    "agasthya": "agastya", "agasthi": "agastya", "agastya": "agastya",
    "kaundinyasa": "kaundinya", "koundinya": "kaundinya", "kondinya": "kaundinya", "kaundilya": "kaundinya",
    "shrivatsa": "srivatsa", "srivatsasa": "srivatsa", "sreevatsa": "srivatsa",
    "haritha": "harita", "harith": "harita",
    "kaushik": "kaushika", "kousika": "kaushika", "kausika": "kaushika", "koushika": "kaushika",
    "sandilya": "shandilya", "shandilyasa": "shandilya", "sandilyasa": "shandilya", "shandily": "shandilya",
    "moudgalya": "maudgalya", "mudgala": "maudgalya", "maudgalyasa": "maudgalya", "mudgal": "maudgalya",
    "parasara": "parashara", "parashar": "parashara", "parasar": "parashara",
    "bhargav": "bhargava",
    "angirasa": "angirasa", "angiras": "angirasa", "aangirasa": "angirasa",
    "kapil": "kapila",
    "gargya": "garga", "garg": "garga",
    "vats": "vatsa",
    "shatamarshanasa": "shatamarshana", "satamarshana": "shatamarshana",
    "kutsasa": "kutsa", "kuthsa": "kutsa",
    "upamanyusa": "upamanyu",
    "kanwa": "kanva", "kanvasa": "kanva",
    "naidruva": "naidhruva", "nydhruva": "naidhruva",
    "dhananjay": "dhananjaya",
    "paurukutsa": "pourukutsa", "pourukutsasa": "pourukutsa",
    "vadhoola": "vadhula", "vaadhula": "vadhula", "vadula": "vadhula",
}


def gotra_word(value: Any, script: str) -> str:
    """Gotra in English (any common spelling, with or without 'gotram') -> the script's word."""
    s = str(value or "").strip()
    if not s:
        return ""
    if not _has_latin(s):
        return s
    k = _key(s)
    k = re.sub(r"(gothram|gotram|gothra|gotra|gotr)$", "", k) or k
    canon = _GOTRA_VARIANTS.get(k, k)
    if canon in _GOTRAS:
        te, dev = _GOTRAS[canon]
        return te if script == TE else dev
    return latin_to_script(re.sub(r"(?i)\s*(gothram|gotram|gothra|gotra)\s*$", "", s), script)


# Names that end in a short "a" in Devanagari too (Sanskrit male names). Every other name typed
# with a final "a" gets a long ā in Devanagari: Sharma -> शर्मा, Gupta -> गुप्ता, Neha -> नेहा.
_DEV_SHORT_FINAL_A = {
    "krishna", "rama", "shiva", "arjuna", "narayana", "govinda", "gopala", "madhava", "keshava",
    "raghava", "mukunda", "ananta", "vasudeva", "venkata", "rudra", "indra", "chandra", "surya",
    "chaitanya", "satya",
}


def _english_word_to_hk(word: str, script: str = TE) -> str:
    """
    An Indian name typed in English -> Harvard-Kyoto, so indic_transliteration can write it.
    English habits handled: w->v, z->j, x->kṣ, q->k, f->ph, c->k (ch->c), ksh->kṣ, sh->ś
    (Telugu writes a final sh as ṣ: Mahesh -> మహేష్, Hindi as ś: महेश), th->t (Geetha -> గీత), ee->ī, oo->ū, aa->ā.
    Devanagari writes a final "a" long (Sharma -> शर्मा) except the names in _DEV_SHORT_FINAL_A;
    Telugu keeps it short, as Telugu spelling does (Sharma -> శర్మ, Sita -> సీత).
    """
    w = re.sub(r"[^a-z]", "", word.lower())
    if not w:
        return ""
    long_final_a = (
        script == DEV and len(w) >= 3 and re.search(r"[^aeiou]a$", w) is not None
        and w not in _DEV_SHORT_FINAL_A and not w.endswith(("endra", "indra"))  # Narendra -> नरेन्द्र
    )
    if re.search(r"[^aeiou]y$", w):  # a final y after a consonant is the vowel i: Shetty -> శెట్టి
        w = w[:-1] + "i"
    prefix = ""
    sri = re.match(r"^s(h)?r(i|ee)", w)  # Sri / Shri / Sree
    if sri:
        prefix, w = "zrI", w[sri.end():]
    w = w.replace("z", "j")
    w = w.replace("x", "kS").replace("q", "k").replace("w", "v").replace("f", "ph")
    w = w.replace("ksh", "kS")
    if w.endswith("sh") and script == TE:
        w = w[:-2] + "S"
    w = w.replace("sh", "z")
    w = w.replace("ch", "\x01").replace("c", "k").replace("\x01", "c")
    w = w.replace("th", "t")
    w = w.replace("ee", "I").replace("oo", "U").replace("aa", "A")
    if long_final_a and w.endswith("a"):
        w = w[:-1] + "A"
    return prefix + w


_TE_ANUSVARA = [
    ("న్క", "ంక"), ("న్గ", "ంగ"), ("న్చ", "ంచ"), ("న్జ", "ంజ"), ("న్ట", "ంట"), ("న్డ", "ండ"),
    ("న్త", "ంత"), ("న్ద", "ంద"), ("న్ధ", "ంధ"), ("మ్బ", "ంబ"), ("మ్ప", "ంప"), ("మ్భ", "ంభ"),
]


def _dev_final(word: str, latin: str, final_virama: bool) -> str:
    """Hindi writes a final consonant without the virama (Kiran -> किरण). Kannada, Malayalam and Tamil
    readers would then say a final "a" (kiraṇa), so for them a name ending in a consonant keeps it."""
    if word.endswith("्"):
        word = word[:-1]
    if final_virama and latin and latin[-1] not in "aeiouy" and word and _is_dev_consonant(word[-1]):
        word += "्"
    return word


def _is_dev_consonant(ch: str) -> bool:
    return "क" <= ch <= "ह" or "क़" <= ch <= "य़"


def latin_to_script(text: Any, script: str, final_virama: bool = False) -> str:
    """Transliterate a name or place typed in English to Telugu or Devanagari. Text already in a script is kept.
    final_virama (Devanagari only): a name ending in a consonant keeps the virama (see _dev_final)."""
    s = str(text or "").strip()
    if not s:
        return ""
    if not _has_latin(s):
        return s
    if script not in (TE, DEV):  # a language code was passed (te / hi / sa)
        script = script_for(script)
    curated = _CURATED_NAMES.get(script, {})
    if s.lower() in curated:
        word = curated[s.lower()]
        if script == DEV and " " not in s:
            word = _dev_final(word, re.sub(r"[^a-z]", "", s.lower()), final_virama)
        return word
    try:
        from indic_transliteration import sanscript
        from indic_transliteration.sanscript import transliterate
        target = sanscript.TELUGU if script == TE else sanscript.DEVANAGARI
    except Exception:
        transliterate = None
        target = None
    out_words: List[str] = []
    for raw in re.split(r"\s+", s):
        low = re.sub(r"[^a-z]", "", raw.lower())
        if not low:
            continue
        if low in curated:
            word = curated[low]
            out_words.append(_dev_final(word, low, final_virama) if script == DEV else word)
            continue
        hk = _english_word_to_hk(low, script)
        if transliterate is None:
            out_words.append(raw)
            continue
        word = transliterate(hk, sanscript.HK, target).strip()
        if script == TE:
            for a, b in _TE_ANUSVARA:
                word = word.replace(a, b)
        else:
            word = _dev_final(word, low, final_virama)
        out_words.append(word)
    return " ".join(out_words)


# ---------------------------------------------------------------------------
# Places
# ---------------------------------------------------------------------------

_DEV_RIVERS = {
    "godavari": "गोदावरी", "ganga": "गङ्गा", "ganges": "गङ्गा", "krishna": "कृष्णा", "yamuna": "यमुना",
    "kaveri": "कावेरी", "cauvery": "कावेरी", "narmada": "नर्मदा", "tungabhadra": "तुङ्गभद्रा",
    "saraswati": "सरस्वती", "sindhu": "सिन्धु", "indus": "सिन्धु", "brahmaputra": "ब्रह्मपुत्र",
    "musi": "मूसी", "mahanadi": "महानदी", "tapi": "तापी",
}
_DEV_CITIES = {
    "hyderabad": "हैदराबाद", "secunderabad": "सिकन्दराबाद", "delhi": "दिल्ली", "new delhi": "नई दिल्ली",
    "mumbai": "मुम्बई", "bengaluru": "बेंगलुरु", "bangalore": "बेंगलुरु", "chennai": "चेन्नई",
    "kolkata": "कोलकाता", "pune": "पुणे", "varanasi": "वाराणसी", "tirupati": "तिरुपति",
    "vijayawada": "विजयवाड़ा", "visakhapatnam": "विशाखापत्तनम", "warangal": "वरंगल",
    "haridwar": "हरिद्वार", "rishikesh": "ऋषिकेश", "ayodhya": "अयोध्या", "mathura": "मथुरा",
    "vrindavan": "वृन्दावन", "ujjain": "उज्जैन", "prayagraj": "प्रयागराज", "allahabad": "प्रयागराज",
    "dwarka": "द्वारका", "puri": "पुरी", "nashik": "नाशिक", "gaya": "गया", "amritsar": "अमृतसर",
    "lucknow": "लखनऊ", "jaipur": "जयपुर", "ahmedabad": "अहमदाबाद", "patna": "पटना",
    "bhopal": "भोपाल", "indore": "इन्दौर", "nagpur": "नागपुर", "agra": "आगरा", "kanpur": "कानपुर",
}


def city_word(city: Any, script: str, final_virama: bool = False) -> str:
    s = str(city or "").strip()
    if not s or not _has_latin(s):
        return s
    if script == DEV and s.lower() in _DEV_CITIES:
        return _DEV_CITIES[s.lower()]
    try:
        from app.services.translation_service import translate_geographical_name

        tr = translate_geographical_name(s, "telugu" if script == TE else "hindi")
        if tr and tr.strip() and tr.strip().lower() != s.lower() and not _has_latin(tr):
            return tr.strip()
    except Exception:
        pass
    return latin_to_script(s, script, final_virama)


def _feature_name(name: str, script: str) -> str:
    n = re.sub(r"(?i)\b(river|nadi|nadee|ocean|sea|mountain|mount|hills?|lake)\b", "", name).strip()
    if script == DEV and n.lower() in _DEV_RIVERS:
        return _DEV_RIVERS[n.lower()]
    return latin_to_script(n, script) if _has_latin(n) else n


def geo_feature_line(data: Dict[str, Any], script: str) -> str:
    """'<river> nadī tīre' / '<sea> samudra tīre' / '<mountain> parvata samīpe' for the place of the pooja."""
    if script == TE:
        try:
            from app.services.divineapi_service import _telugu_geographical_feature_from_data

            line = _telugu_geographical_feature_from_data(data)
            return line.replace("నదీ తటే", "నదీ తీరే").replace("నదీ తీరం", "నదీ తీరే")
        except Exception:
            pass
    for key, suffix_te, suffix_dev in (
        ("nearby_ocean", "సముద్ర తీరే", "समुद्रतीरे"),
        ("nearby_sea", "సముద్ర తీరే", "समुद्रतीरे"),
        ("nearby_river", "నదీ తీరే", "नदीतीरे"),
        ("nearby_mountain", "పర్వత సమీపే", "पर्वतसमीपे"),
    ):
        v = str(data.get(key) or "").strip()
        if v:
            name = _feature_name(v, script)
            if name:
                return f"{name} {suffix_te if script == TE else suffix_dev}"
    return ""


def geo_reference_line(data: Dict[str, Any], script: str, lang: str) -> str:
    try:
        from app.services.continent_dweepa_varsha import parse_coords, resolve_geographical_reference

        lat, lon = parse_coords(data.get("latitude"), data.get("longitude"))
        iso = "te" if script == TE else ((lang or "sa").strip().lower() if (lang or "").strip().lower() in ("hi", "sa") else "sa")
        line = resolve_geographical_reference(iso, data.get("location_country"), lat, lon)
    except Exception:
        line = ""
    return line or ("జంబూద్వీపే భరతవర్షే భరతఖండే మేరోః దక్షిణ దిగ్భాగే" if script == TE else "जम्बूद्वीपे भरतवर्षे भरतखण्डे मेरोः दक्षिण दिग्भागे")


# ---------------------------------------------------------------------------
# Purpose, deity and closing
# ---------------------------------------------------------------------------

INTENT = {
    TE: {
        "general": "క్షేమ స్థైర్య ధైర్య విజయ అభయ ఆయురారోగ్య ఐశ్వర్యాభివృద్ధ్యర్థం",
        "health": "ఆయురారోగ్య ఐశ్వర్యాభివృద్ధ్యర్థం",
        "wealth": "ధన ధాన్య ఐశ్వర్యాభివృద్ధ్యర్థం",
        "papam": "సకల పాప నివృత్త్యర్థం",
        "business": "వ్యాపారాభివృద్ధ్యర్థం",
    },
    DEV: {
        "general": "क्षेम स्थैर्य धैर्य विजय अभय आयुरारोग्य ऐश्वर्याभिवृद्ध्यर्थं",
        "health": "आयुरारोग्य ऐश्वर्याभिवृद्ध्यर्थं",
        "wealth": "धन धान्य ऐश्वर्याभिवृद्ध्यर्थं",
        "papam": "सकल पाप निवृत्त्यर्थं",
        "business": "व्यापाराभिवृद्ध्यर्थं",
    },
}

# (words found in the pooja name, Telugu deity, Devanagari deity). First match wins.
_DEITIES: List[Tuple[Tuple[str, ...], str, str]] = [
    (("kubera",), "శ్రీ లక్ష్మీ కుబేర", "श्री लक्ष्मीकुबेर"),
    (("mrityunjaya",), "శ్రీ మృత్యుంజయ", "श्री मृत्युञ्जय"),
    (("satyanarayan",), "శ్రీ సత్యనారాయణ స్వామి", "श्री सत्यनारायण"),
    (("ganesh", "ganapati", "ganapathi", "vinayaka", "vinayak"), "శ్రీ మహాగణపతి", "श्री महागणपति"),
    (("lakshmi",), "శ్రీ మహాలక్ష్మీ", "श्री महालक्ष्मी"),
    (("rudra", "shiva", "pradosh"), "శ్రీ సాంబసదాశివ", "श्री साम्बसदाशिव"),
    (("kali",), "శ్రీ కాళికా", "श्री कालिका"),
    (("durga", "navaratri", "mata ki", "mata ka"), "శ్రీ దుర్గా పరమేశ్వరీ", "श्री दुर्गापरमेश्वरी"),
    (("saraswati",), "శ్రీ సరస్వతీ", "श्री सरस्वती"),
    (("hanuman",), "శ్రీ ఆంజనేయ స్వామి", "श्री हनुमान्"),
    (("navagraha", "navgraha"), "శ్రీ నవగ్రహ దేవతా", "श्री नवग्रहदेवता"),
    (("ayush",), "శ్రీ ఆయుర్దేవతా", "श्री आयुर्देवता"),
    (("vastu",), "శ్రీ వాస్తు పురుష", "श्री वास्तुपुरुष"),
    (("ekadashi",), "శ్రీ మహావిష్ణు", "श्री महाविष्णु"),
]

_INVOCATION_DEFAULT = {TE: "ఓం శ్రీమహాగణపతయే నమః ॥", DEV: "ॐ श्रीमहागणपतये नमः ॥"}
_INVOCATION_LAKSHMI = {TE: "ఓం శ్రీమహాలక్ష్మ్యై నమః ॥", DEV: "ॐ श्रीमहालक्ष्म्यै नमः ॥"}


def deity_for_pooja(pooja_name: Optional[str], script: str) -> str:
    low = (pooja_name or "").lower()
    for words, te, dev in _DEITIES:
        if any(w in low for w in words):
            return te if script == TE else dev
    return ""


def invocation_for_pooja(pooja_name: Optional[str], script: str) -> str:
    low = (pooja_name or "").lower()
    if "lakshmi" in low and "kubera" not in low:
        return _INVOCATION_LAKSHMI[script]
    return _INVOCATION_DEFAULT[script]


def closing_line(pooja_name: Optional[str], script: str) -> str:
    low = (pooja_name or "").lower()
    if "tarpan" in low:
        return "పితృ తర్పణం కరిష్యే ॥" if script == TE else "पितृतर्पणं करिष्ये ॥"
    if "homam" in low or "homa" in low or "havan" in low:
        return "యథాశక్తి హోమకర్మ కరిష్యే ॥" if script == TE else "यथाशक्ति होमकर्म करिष्ये ॥"
    if script == TE:
        return "యథాశక్తి ధ్యాన ఆవాహనాది షోడశోపచార పూజాం కరిష్యే ॥"
    return "यथाशक्ति ध्यानावाहनादि षोडशोपचार पूजां करिष्ये ॥"


# ---------------------------------------------------------------------------
# Building the text
# ---------------------------------------------------------------------------

def panchang_words(p: Dict[str, Any], lang: str) -> Dict[str, str]:
    """
    Calendar words for one panchang (from panchang_calendar.compute_panchang).
    Hindi uses the purnimanta month name (North Indian panchang): in Krishna paksha the month
    is already named after the next one. Telugu and Sanskrit keep amanta.
    The ritu goes with the month that is named, two months to a ritu: मार्गशीर्ष is हेमन्त, so a
    Hindi sankalp never says "शरदृतौ ... मार्गशीर्ष मासे" (amanta कार्तिक is शरद).
    """
    script = script_for(lang)
    masa_index = int(p.get("masa_index", 0)) % 12
    ritu_index = int(p.get("ritu_index", masa_index // 2)) % 6
    paksha_en = p.get("paksha") or "Shukla"
    adhika = bool(p.get("adhika_masa"))
    nija = bool(p.get("nija_masa"))
    if (lang or "").strip().lower() in ("hi", "hindi") and paksha_en == "Krishna" and not adhika:
        masa_index = (masa_index + 1) % 12
        nija = False
        ritu_index = masa_index // 2
    masa = MASA[script][masa_index]
    if adhika:
        masa = f"{ADHIKA[script]} {masa}"
    elif nija:
        masa = f"{NIJA[script]} {masa}"

    t = int(p.get("tithi_index", 1))
    tithi_loc = TITHI_LOC[script][14] if t == 15 else TITHI_LOC[script][15] if t == 30 else TITHI_LOC[script][(t - 1) % 15]

    karana_en = p.get("karana") or ""
    k_idx = _KARANA_EN.index(karana_en) if karana_en in _KARANA_EN else None

    return {
        "samvatsara": SAMVATSARA[script][int(p.get("samvatsara_index", 0)) % 60],
        "ayana": AYANA[script].get(p.get("ayana") or "", ""),
        "ritu": RITU_LOC[script][ritu_index],
        "masa": masa,
        "paksha": PAKSHA[script].get(paksha_en, ""),
        "tithi": tithi_loc,
        "vasara": VASARA[script][int(p.get("vara_index", 0)) % 7],
        "nakshatra": NAKSHATRA[script][int(p.get("nakshatra_index", 0)) % 27],
        "yoga": YOGA[script][int(p.get("yoga_index", 0)) % 27],
        "karana": KARANA[script][k_idx] if k_idx is not None else "",
    }


def panchang_block_lines(p: Dict[str, Any], lang: str) -> List[str]:
    script = script_for(lang)
    w = panchang_words(p, lang)
    if script == TE:
        return [
            "అస్మిన్ వర్తమాన వ్యావహారిక చాంద్రమానేన",
            f"శ్రీ {w['samvatsara']} నామ సంవత్సరే",
            w["ayana"],
            w["ritu"],
            f"{w['masa']} మాసే",
            f"{w['paksha']} పక్షే",
            f"{w['tithi']} తిథౌ",
            w["vasara"],
            f"{w['nakshatra']} నక్షత్రే",
            f"{w['yoga']} యోగే",
            f"{w['karana']} కరణే" if w["karana"] else "",
            "ఏవం గుణ విశేషణ విశిష్టాయాం శుభతిథౌ",
        ]
    return [
        "अस्मिन् वर्तमान व्यावहारिक चान्द्रमानेन",
        f"श्री {w['samvatsara']} नाम संवत्सरे",
        w["ayana"],
        w["ritu"],
        f"{w['masa']} मासे",
        f"{w['paksha']} पक्षे",
        f"{w['tithi']} तिथौ",
        w["vasara"],
        f"{w['nakshatra']} नक्षत्रे",
        f"{w['yoga']} योगे",
        f"{w['karana']} करणे" if w["karana"] else "",
        "एवं गुण विशेषण विशिष्टायां शुभतिथौ",
    ]


_SPOUSE_RELATIONS = ("wife", "spouse", "husband")


def person_lines(
    script: str,
    name: str,
    gotra: str,
    is_female: bool,
    birth_nak: str,
    birth_rashi: str,
    spouse_name: str,
    other_names: List[str],
) -> List[str]:
    """The kartā in the genitive: śrīmataḥ <gotra> gotrasya ... <name> nāmadheyasya ... mama sakuṭumbasya."""
    lines: List[str] = []
    if script == TE:
        honor = "శ్రీమత్యాః" if is_female else "శ్రీమతః"
        if gotra:
            lines.append(f"{honor} {gotra} {'గోత్రవత్యాః' if is_female else 'గోత్రస్య'}")
        birth = " ".join(x for x in (f"{birth_nak} నక్షత్రే" if birth_nak else "", f"{birth_rashi} రాశౌ" if birth_rashi else "") if x)
        if birth:
            lines.append(f"{birth} {'జాతాయాః' if is_female else 'జాతస్య'}")
        prefix = "" if gotra else f"{honor} "
        lines.append(f"{prefix}{name} {'నామధేయవత్యాః' if is_female else 'నామధేయస్య'}")
        if spouse_name:
            lines.append(f"{spouse_name} {'భర్తృ సమేతాయాః' if is_female else 'ధర్మపత్నీ సమేతస్య'}")
        if other_names:
            lines.append(f"{', '.join(other_names)} {'సహితాయాః' if is_female else 'సహితస్య'}")
        lines.append("మమ సకుటుంబాయాః" if is_female else "మమ సకుటుంబస్య")
        return lines
    honor = "श्रीमत्याः" if is_female else "श्रीमतः"
    if gotra:
        lines.append(f"{honor} {gotra} {'गोत्रवत्याः' if is_female else 'गोत्रस्य'}")
    birth = " ".join(x for x in (f"{birth_nak} नक्षत्रे" if birth_nak else "", f"{birth_rashi} राशौ" if birth_rashi else "") if x)
    if birth:
        lines.append(f"{birth} {'जातायाः' if is_female else 'जातस्य'}")
    prefix = "" if gotra else f"{honor} "
    lines.append(f"{prefix}{name} {'नामधेयवत्याः' if is_female else 'नामधेयस्य'}")
    if spouse_name:
        lines.append(f"{spouse_name} {'भर्तृ समेतायाः' if is_female else 'धर्मपत्नी समेतस्य'}")
    if other_names:
        lines.append(f"{', '.join(other_names)} {'सहितायाः' if is_female else 'सहितस्य'}")
    lines.append("मम सकुटुम्बायाः" if is_female else "मम सकुटुम्बस्य")
    return lines


def _is_female(data: Dict[str, Any]) -> bool:
    if data.get("is_female") is not None:
        return bool(data.get("is_female"))
    g = str(data.get("gender") or "").strip().lower()
    return g.endswith("female") or g in ("f", "woman")


def build_sankalpam(
    lang: str,
    data: Dict[str, Any],
    panchang: Dict[str, Any],
    pooja_name: Optional[str] = None,
    invocation: Optional[str] = None,
    keep_latin_names: bool = False,
    final_virama: bool = False,
) -> Tuple[str, List[str]]:
    """
    The whole sankalpam for one person, place and moment. Returns (text, names to highlight).

    data keys used: user_name / user_name_raw, gotram / gotram_raw, gender or is_female,
    birth_nakshatra, birth_rashi, location_city, location_country, latitude, longitude,
    nearby_river / nearby_sea / nearby_ocean / nearby_mountain / primary_geographical_feature,
    sankalpa_intent, family_members [{name, name_raw, relation_raw}].

    lang: te, hi, sa, mr, or one of OTHER_SCRIPTS (the Sanskrit text in that script).
    keep_latin_names: the person's, the family's and the city's names stay as typed (for English).
    final_virama: names typed in English that end in a consonant keep the virama (for Kannada,
    Malayalam and Tamil, whose readers would otherwise say a final "a").
    """
    code = (lang or "").strip().lower()
    from app.services import sankalpa_translate

    if sankalpa_translate.is_translated(code):
        # The sankalpam in the language's own words (a trial, owner 17 Dec 2026)
        return sankalpa_translate.build_translated_sankalpam(code, data, panchang, pooja_name)
    if code in OTHER_SCRIPTS:
        text, names = build_sankalpam(
            "sa", data, panchang, pooja_name, invocation,
            keep_latin_names=(code == "en"), final_virama=(code in _READ_FINAL_A),
        )
        out = to_script(text, code)
        _remember_devanagari(out, text)
        return out, [to_script(n, code) for n in names]

    script = script_for(lang)
    is_te = script == TE
    female = _is_female(data)

    def person_name(raw: Any) -> str:
        return str(raw or "").strip() if keep_latin_names else latin_to_script(raw, script, final_virama)

    name = person_name(data.get("user_name_raw") or data.get("user_name") or "")
    gotra = gotra_word(data.get("gotram_raw") or data.get("gotram") or "", script)
    birth_nak = nakshatra_word(data.get("birth_nakshatra_raw") or data.get("birth_nakshatra") or "", script)
    birth_rashi = rashi_word(data.get("birth_rashi_raw") or data.get("birth_rashi") or "", script)

    spouse_name = ""
    others: List[str] = []
    for m in data.get("family_members") or []:
        n = person_name(m.get("name_raw") or m.get("name") or "")
        if not n:
            continue
        rel = str(m.get("relation_raw") or m.get("relation") or "").strip().lower()
        if rel in _SPOUSE_RELATIONS and not spouse_name:
            spouse_name = n
        else:
            others.append(n)

    city_raw = data.get("location_city_raw") or data.get("location_city") or ""
    city = str(city_raw).strip() if keep_latin_names else city_word(city_raw, script, final_virama)
    intent_key = str(data.get("sankalpa_intent") or "general").strip().lower()
    intent = INTENT[script].get(intent_key, INTENT[script]["general"])
    deity = deity_for_pooja(pooja_name, script)

    if is_te:
        opening = [
            "మమోపాత్త సమస్త దురితక్షయ ద్వారా",
            "శ్రీ పరమేశ్వర ప్రీత్యర్థం",
            "శుభే శోభనే ముహూర్తే",
            "శ్రీ మహావిష్ణోరాజ్ఞయా ప్రవర్తమానస్య",
            "అద్య బ్రహ్మణః ద్వితీయ పరార్ధే",
            "శ్వేతవరాహ కల్పే",
            "వైవస్వత మన్వంతరే",
            "అష్టావింశతితమే కలియుగే",
            "ప్రథమ పాదే",
        ]
        place = [geo_reference_line(data, script, lang), f"{city} నగరే" if city else "", geo_feature_line(data, script)]
        purpose = [intent, "ధర్మార్థ కామ మోక్ష చతుర్విధ ఫల పురుషార్థ సిద్ధ్యర్థం"]
        offering = [f"{deity} ప్రీత్యర్థం" if deity else "", closing_line(pooja_name, script)]
    else:
        opening = [
            "ममोपात्त समस्त दुरितक्षय द्वारा",
            "श्री परमेश्वर प्रीत्यर्थं",
            "शुभे शोभने मुहूर्ते",
            "श्री महाविष्णोराज्ञया प्रवर्तमानस्य",
            "अद्य ब्रह्मणः द्वितीय परार्धे",
            "श्वेतवराह कल्पे",
            "वैवस्वत मन्वन्तरे",
            "अष्टाविंशतितमे कलियुगे",
            "प्रथम पादे",
        ]
        place = [geo_reference_line(data, script, lang), f"{city} नगरे" if city else "", geo_feature_line(data, script)]
        purpose = [intent, "धर्मार्थ काम मोक्ष चतुर्विध फल पुरुषार्थ सिद्ध्यर्थं"]
        offering = [f"{deity} प्रीत्यर्थं" if deity else "", closing_line(pooja_name, script)]

    blocks = [
        [invocation or invocation_for_pooja(pooja_name, script)],
        opening,
        place,
        panchang_block_lines(panchang, lang),
        person_lines(script, name, gotra, female, birth_nak, birth_rashi, spouse_name, others) + purpose,
        offering,
    ]
    text = "\n\n".join("\n".join(l for l in block if l and l.strip()) for block in blocks)
    highlights = [n for n in [name, spouse_name, *others] if n]
    return normalize_sankalpa_text(text), highlights


# ---------------------------------------------------------------------------
# The same Sanskrit in other scripts, and back to Devanagari for the voice
# ---------------------------------------------------------------------------

# Language code -> indic_transliteration scheme for the Sanskrit text in that language's script
# Scripts whose readers say a final "a" on a consonant (see _dev_final)
_READ_FINAL_A = ("kn", "ml", "ta")

OTHER_SCRIPTS = {
    "en": "iast",
    "kn": "kannada",
    "ml": "malayalam",
    "ta": "tamil",
    "gu": "gujarati",
    "bn": "bengali",
    "or": "oriya",
    "pa": "gurmukhi",
}

# Scripts with no letter for the vowel ṛ: written as Tamil and Telugu say it (kru-) and as
# Punjabi says it (kri-), never as a leftover Devanagari mark
_NO_VOCALIC_R = {
    "ta": (("ृ", "्रु"), ("ॄ", "्रू"), ("ऋ", "रु"), ("ॠ", "रू")),
    "pa": (("ृ", "्रि"), ("ॄ", "्री"), ("ऋ", "रि"), ("ॠ", "री")),
}


def to_script(text: str, code: str) -> str:
    """Devanagari Sanskrit -> the script of `code` (OTHER_SCRIPTS). Letters already in Latin stay as they are."""
    scheme = OTHER_SCRIPTS.get((code or "").strip().lower())
    if not scheme or not text:
        return text
    from indic_transliteration.sanscript import transliterate

    s = text
    for a, b in _NO_VOCALIC_R.get(code, ()):
        s = s.replace(a, b)
    if code == "pa":
        s = s.replace("ॐ", "ओं")  # never ੴ (Ik Onkar): that is the Sikh symbol, not Om
    out = transliterate(s, "devanagari", scheme)
    if code == "pa":
        # ष comes out as ਸ਼ with one more nukta dot
        out = out.replace("ਸ਼਼", "ਸ਼").replace("਼਼", "਼")
    return out


# Read by the Sanskrit (Hindi) voice from Devanagari. Tamil, Kannada and Malayalam have voices that
# read their own script; English and these scripts do not.
_SPEAK_AS_DEVANAGARI = ("en", "gu", "bn", "or", "pa")


# The Devanagari each text in another script was made from, so the voice reads that and not a
# transliteration back: Bengali writes ब and व alike, Gurmukhi has no ष or ऋ. Only the latest texts,
# in this process; without it the voice transliterates back, which is exact for English and Gujarati.
_DEV_SOURCE: "OrderedDict[str, str]" = OrderedDict()
_DEV_SOURCE_MAX = 256


def _remember_devanagari(text: str, dev: str) -> None:
    key = (text or "").strip()
    if not key:
        return
    _DEV_SOURCE[key] = dev
    _DEV_SOURCE.move_to_end(key)
    while len(_DEV_SOURCE) > _DEV_SOURCE_MAX:
        _DEV_SOURCE.popitem(last=False)


def _mark_names(s: str, keep_names: Any, city: Optional[str]) -> Tuple[str, Dict[str, str]]:
    """Names typed in English -> marks, and each mark's Devanagari (as the Hindi sankalpam writes it)."""
    city_raw = str(city or "").strip()
    names = {str(k).strip() for k in keep_names or () if k and str(k).strip()}
    if city_raw:
        names.add(city_raw)
    marks: Dict[str, str] = {}
    for i, raw in enumerate(sorted(names, key=len, reverse=True)):
        if raw in s:
            mark = f"⟦{chr(0x2460 + i)}⟧"
            s = s.replace(raw, mark)
            # The place table only for the city: it matches parts of words, so not for people
            marks[mark] = city_word(raw, DEV) if raw == city_raw else latin_to_script(raw, DEV)
    return s, marks


def speech_text_for(
    text: str, code: Optional[str], keep_names: Any = (), city: Optional[str] = None
) -> Tuple[str, Optional[str]]:
    """
    What the voice reads, and the voice's language (None: the usual voice for the language).

    The Sanskrit in English letters, or in Gujarati, Bengali, Odia or Gurmukhi script, is read by
    the Sanskrit voice from Devanagari: the Devanagari it was made from when that is still known,
    else a transliteration back. Names typed in English (keep_names: the person and the family;
    city) are written in Devanagari the way the Hindi sankalpam writes them.
    """
    code = (code or "").strip().lower()
    from app.services.sankalpa_translate import is_translated

    if is_translated(code):
        # The sankalpam is in the language's own words: the voice reads it as it is
        return text, None
    if code not in _SPEAK_AS_DEVANAGARI or not text:
        return text, None

    source = _DEV_SOURCE.get(text.strip())
    if source is not None:
        out, marks = _mark_names(source, keep_names, city) if code == "en" else (source, {})
    else:
        from indic_transliteration.sanscript import transliterate

        s, marks = _mark_names(text, keep_names, city) if code == "en" else (text, {})
        out = transliterate(s, OTHER_SCRIPTS[code], "devanagari")
    for mark, dev in marks.items():
        out = out.replace(mark, dev)
    return out, "sanskrit"


# ---------------------------------------------------------------------------
# Clean-up for text that came from a template with variables
# ---------------------------------------------------------------------------

_TE_FIXES = [
    ("పారార్ధే", "పరార్ధే"),
    ("అష్టావింశతితే", "అష్టావింశతితమే"),
    ("దక్షిణాయణే", "దక్షిణాయనే"),
    ("శరద్ ఋతౌ", "శరదృతౌ"),
    ("మసే మాసే", "మాసే"),
    ("నదీ తీరం", "నదీ తీరే"),
    ("నదీ తటే", "నదీ తీరే"),
    ("సముద్ర తీరం", "సముద్ర తీరే"),
    ("పర్వత సమీపం", "పర్వత సమీపే"),
    ("జమ్బుద్వీపే", "జంబూద్వీపే"),
    ("జమ్బూద్వీపే", "జంబూద్వీపే"),
    ("భారతవర్షే", "భరతవర్షే"),
    ("భారతఖణ్డే", "భరతఖండే"),
    ("భరతఖణ్డే", "భరతఖండే"),
]
_DEV_FIXES = [
    ("पारार्धे", "परार्धे"),
    ("अष्टाविंशतिते", "अष्टाविंशतितमे"),
    ("दक्षिणायणे", "दक्षिणायने"),
    ("शरद् ऋतौ", "शरदृतौ"),
    ("जम्बुद्वीपे", "जम्बूद्वीपे"),
    ("भारतवर्षे", "भरतवर्षे"),
    ("भारतखण्डे", "भरतखण्डे"),
]
_TE_VARA_TO_VASARA = {
    "ఆదివారం": "భాను", "సోమవారం": "ఇందు", "మంగళవారం": "భౌమ", "బుధవారం": "సౌమ్య",
    "గురువారం": "గురు", "శుక్రవారం": "భృగు", "శనివారం": "స్థిర",
}
_DEV_VARA_TO_VASARA = {
    "रविवार": "रवि", "सोमवार": "सोम", "मंगलवार": "भौम", "बुधवार": "बुध",
    "गुरुवार": "गुरु", "शुक्रवार": "शुक्र", "शनिवार": "शनि",
}
_EMPTY_SUFFIX_LINE = re.compile(
    r"^\s*(నక్షత్రే|రాశౌ|తిథౌ|మాసే|పక్షే|వాసరే|వారే|యోగే|కరణే|ఋతౌ|సంవత్సరే|నామ సంవత్సరే|గోత్ర|గోత్రస్య|"
    r"నామధేయస్య|స్థానే|నగరే|అహం|అయనే|"
    r"नक्षत्रे|राशौ|तिथौ|मासे|पक्षे|वासरे|वारे|योगे|करणे|ऋतौ|संवत्सरे|नाम संवत्सरे|गोत्र|गोत्रस्य|"
    r"नामधेयस्य|स्थाने|नगरे|अहं|अयने)\s*[।॥]?\s*$"
)


def normalize_sankalpa_text(text: str) -> str:
    """Fix the known spelling and grammar slips, drop lines whose value came out empty."""
    if not text:
        return text or ""
    out = text
    for a, b in _TE_FIXES + _DEV_FIXES:
        out = out.replace(a, b)
    out = re.sub(r"(ఉత్తరాయణే|దక్షిణాయనే)\s+అయనే", r"\1", out)
    out = re.sub(r"(उत्तरायणे|दक्षिणायने)\s+अयने", r"\1", out)
    for vara, stem in _TE_VARA_TO_VASARA.items():
        out = re.sub(rf"{vara}\s+వారే", f"{stem} వాసరే", out)
    for vara, stem in _DEV_VARA_TO_VASARA.items():
        out = re.sub(rf"{vara}\s+वारे", f"{stem}वासरे", out)
    lines = [l for l in out.split("\n") if not _EMPTY_SUFFIX_LINE.match(l)]
    out = "\n".join(lines)
    out = re.sub(r"\n{3,}", "\n\n", out)
    return out.strip()
