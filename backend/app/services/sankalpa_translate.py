"""
The sankalpam in the chosen language itself, not the Sanskrit in that language's script.

Owner, 17 Dec 2026 (a trial): English, Hindi, Punjabi and the other languages get the meaning of
the sankalpam in that language, written the way its people write, and the voice reads it in that
language. Sanskrit (sa) stays the Sanskrit sankalpam (sankalpa_text.build_sankalpam). Turn the
trial off with SANKALPAM_TRANSLATE=false.

Each language's lines and names are in app/services/sankalpa_lang/<code>.py. Names that are not
in those tables (yoga, karana, samvatsara, gotra, cities, people) are written from Devanagari.
These are drafts until someone who knows each language checks them (RULEBOOK section 5).
"""
import importlib
import re
from types import ModuleType
from typing import Any, Dict, List, Optional, Tuple

from app.config import settings
from app.services import sankalpa_text as st

TRANSLATED_LANGUAGES = ("en", "hi", "mr", "te", "ta", "kn", "ml", "gu", "bn", "or", "pa")

# North Indian (purnimanta) months: in Krishna paksha the month is already named after the next one
_PURNIMANTA = ("hi", "pa", "or")

# (words found in the pooja name, deity key in each language's DEITY), first match wins;
# the same order as sankalpa_text._DEITIES
_DEITY_KEYS: List[Tuple[Tuple[str, ...], str]] = [
    (("kubera",), "lakshmi_kubera"),
    (("mrityunjaya",), "mrityunjaya"),
    (("satyanarayan",), "satyanarayana"),
    (("ganesh", "ganapati", "ganapathi", "vinayaka", "vinayak"), "ganapati"),
    (("lakshmi",), "lakshmi"),
    (("rudra", "shiva", "pradosh"), "shiva"),
    (("kali",), "kali"),
    (("durga", "navaratri", "mata ki", "mata ka"), "durga"),
    (("saraswati",), "saraswati"),
    (("hanuman",), "hanuman"),
    (("navagraha", "navgraha"), "navagraha"),
    (("ayush",), "ayur_devata"),
    (("vastu",), "vastu_purusha"),
    (("ekadashi",), "vishnu"),
]

_INTENTS = ("general", "health", "wealth", "papam", "business")

# Countries people type in English, in Devanagari (Hindi), written into the other scripts from
# here; English gets them as typed, or as below
_COUNTRY_DEV = {
    "india": "भारत", "bharat": "भारत", "united states": "अमेरिका", "united states of america": "अमेरिका",
    "usa": "अमेरिका", "us": "अमेरिका", "america": "अमेरिका", "united kingdom": "ब्रिटेन", "uk": "ब्रिटेन",
    "great britain": "ब्रिटेन", "england": "इंग्लैंड", "canada": "कनाडा", "australia": "आस्ट्रेलिया",
    "new zealand": "न्यूजीलैंड", "singapore": "सिंगापुर", "malaysia": "मलेशिया",
    "united arab emirates": "संयुक्त अरब अमीरात", "uae": "संयुक्त अरब अमीरात", "germany": "जर्मनी",
    "france": "फ्रांस", "netherlands": "नीदरलैंड", "ireland": "आयरलैंड", "italy": "इटली",
    "switzerland": "स्विट्जरलैंड", "south africa": "दक्षिण अफ्रीका", "mauritius": "मारीशस", "fiji": "फिजी",
    "nepal": "नेपाल", "sri lanka": "श्रीलंका", "bangladesh": "बांग्लादेश", "qatar": "कतर", "kuwait": "कुवैत",
    "oman": "ओमान", "bahrain": "बहरीन", "saudi arabia": "सऊदी अरब", "japan": "जापान",
    "thailand": "थाईलैंड", "indonesia": "इंडोनेशिया", "kenya": "केन्या", "tanzania": "तंजानिया",
    "uganda": "युगांडा", "guyana": "गयाना", "suriname": "सूरीनाम", "trinidad and tobago": "त्रिनिदाद-टोबैगो",
}
_COUNTRY_EN = {
    "united states": "the United States", "united states of america": "the United States",
    "usa": "the United States", "us": "the United States", "america": "the United States",
    "united kingdom": "the United Kingdom", "uk": "the United Kingdom",
    "united arab emirates": "the United Arab Emirates", "uae": "the United Arab Emirates",
    "netherlands": "the Netherlands",
}
# Seas and oceans (the name without "sea" / "ocean"), in Devanagari
_SEA_DEV = {
    "arabian": "अरब", "indian": "हिंद", "pacific": "प्रशांत", "atlantic": "अटलांटिक",
    "mediterranean": "भूमध्य", "caribbean": "कैरिबियन", "red": "लाल", "andaman": "अंडमान",
    "laccadive": "लक्षद्वीप", "arctic": "आर्कटिक", "southern": "दक्षिणी",
}


# A gulf, a bay, a beach or a lake: the lines would call it a sea or a river, so it gets no line
# (English names it as it is)
_NOT_SEA_OR_RIVER = re.compile(r"(?i)\b(gulf|bay|beach|lake|lagoon|creek|harbou?r|port|island|backwaters?|point|park)\b")


# A bay or a gulf: the whole line in each language (the sea line would add its own "sea")
_SHORE_LINES = {
    "bay of bengal": {
        "hi": "बंगाल की खाड़ी के तट पर,", "pa": "ਬੰਗਾਲ ਦੀ ਖਾੜੀ ਦੇ ਕੰਢੇ,", "te": "బంగాళాఖాత తీరంలో,",
        "kn": "ಬಂಗಾಳ ಕೊಲ್ಲಿಯ ತೀರದಲ್ಲಿ,", "mr": "बंगालच्या उपसागराच्या किनाऱ्यावर,", "gu": "બંગાળની ખાડીના કિનારે,",
        "bn": "বঙ্গোপসাগরের তীরে,", "or": "ବଙ୍ଗୋପସାଗର ତୀରରେ,", "ta": "வங்காள விரிகுடாவின் கரையில்,",
        "ml": "ബംഗാൾ ഉൾക്കടലിന്റെ തീരത്ത്,",
    },
    "gulf of mexico": {
        "hi": "मेक्सिको की खाड़ी के तट पर,", "pa": "ਮੈਕਸੀਕੋ ਦੀ ਖਾੜੀ ਦੇ ਕੰਢੇ,", "te": "మెక్సికో అఖాతం తీరంలో,",
        "kn": "ಮೆಕ್ಸಿಕೋ ಕೊಲ್ಲಿಯ ತೀರದಲ್ಲಿ,", "mr": "मेक्सिकोच्या आखाताच्या किनाऱ्यावर,", "gu": "મેક્સિકોના અખાતના કિનારે,",
        "bn": "মেক্সিকো উপসাগরের তীরে,", "or": "ମେକ୍ସିକୋ ଉପସାଗର ତୀରରେ,", "ta": "மெக்சிகோ வளைகுடாவின் கரையில்,",
        "ml": "മെക്സിക്കോ ഉൾക്കടലിന്റെ തീരത്ത്,",
    },
}


def _place_key(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^a-z ]", "", str(s or "").lower())).strip()


def is_translated(code: Optional[str]) -> bool:
    """True when this language's sankalpam is its own words (the trial is on), not the Sanskrit."""
    return bool(settings.sankalpam_translate) and (code or "").strip().lower() in TRANSLATED_LANGUAGES


def _lang(code: str) -> ModuleType:
    return importlib.import_module(f"app.services.sankalpa_lang.{code}")


# ---------------------------------------------------------------------------
# Writing a Devanagari word the way each language writes it
# ---------------------------------------------------------------------------

_NASAL_BEFORE = (("ङ्", "कखगघ"), ("ञ्", "चछजझ"), ("ण्", "टठडढ"), ("न्", "तथदध"), ("म्", "पफबभ"))


def natural_devanagari(s: str, drop_final_halant: bool = True, anusvara: bool = True) -> str:
    """Sanskrit spelling -> everyday spelling: पञ्चमी -> पंचमी, गङ्गा -> गंगा, शरद् -> शरद.
    anusvara=False keeps ङ्ग, ञ्च (Tamil, Bengali and Odia write the nasal as a letter)."""
    if anusvara:
        for nasal, next_letters in _NASAL_BEFORE:
            s = re.sub(f"{nasal}(?=[{next_letters}])", "ं", s)
    if drop_final_halant:
        s = re.sub(r"्(?=$|[\s,.।॥-])", "", s)
    return s


def roman(dev: str) -> str:
    """Devanagari -> simple Roman letters with capitals: मार्गशीर्ष -> Margashirsha, द्वितीया -> Dwitiya."""
    from indic_transliteration.sanscript import transliterate

    s = transliterate(natural_devanagari(dev).replace("ॉ", "ा").replace("ऑ", "आ"), "devanagari", "iast")
    s = s.replace("ch", "\0").replace("c", "ch").replace("\0", "chh")
    s = re.sub(r"ṃ(?=[kgcjṭḍtdn])", "n", s).replace("ṃ", "m")
    for a, b in (
        ("jñ", "gy"), ("kṣ", "ksh"), ("ś", "sh"), ("ṣ", "sh"), ("ā", "a"), ("ī", "i"), ("ū", "u"),
        ("ṝ", "ri"), ("ṛ", "ri"), ("ḷ", "li"), ("ṅ", "n"), ("ñ", "n"), ("ṭ", "t"), ("ḍ", "d"),
        ("ṇ", "n"), ("ḥ", "h"), ("ē", "e"), ("ō", "o"),
    ):
        s = s.replace(a, b)
    s = re.sub(r"(?<![a-z])(d|s|sh)v", r"\1w", s)  # Dwitiya, Swati, Shweta
    return title_case(s)


def title_case(s: str) -> str:
    """Each word with a capital first letter, the rest as it is: 'ravi sharma' -> 'Ravi Sharma'."""
    return re.sub(r"(^|[\s\-(])([a-z])", lambda m: m.group(1) + m.group(2).upper(), str(s or "").strip())


# ---------------------------------------------------------------------------
# The sankalpam
# ---------------------------------------------------------------------------

def build_translated_sankalpam(
    lang: str,
    data: Dict[str, Any],
    panchang: Dict[str, Any],
    pooja_name: Optional[str] = None,
) -> Tuple[str, List[str]]:
    """
    The whole sankalpam in `lang` (one of TRANSLATED_LANGUAGES), for one person, place and moment.
    Returns (text, names to highlight). Same data keys as sankalpa_text.build_sankalpam.
    """
    code = (lang or "").strip().lower()
    L = _lang(code)
    W: Dict[str, str] = L.LINES
    female = st._is_female(data)
    final_virama = code in st._READ_FINAL_A

    def to_script(dev: str) -> str:
        """A Devanagari word (from the tables in sankalpa_text, or a name) in this language."""
        if not dev:
            return ""
        if code == "en":
            return roman(dev)
        s = natural_devanagari(dev, drop_final_halant=not final_virama, anusvara=getattr(L, "ANUSVARA", True))
        if code not in ("hi", "mr"):
            # The English "o" of न्यूयॉर्क: the other scripts write it as a long a (ਨਿਊਯਾਰਕ, న్యూయార్క్)
            s = s.replace("ॉ", "ा").replace("ऑ", "आ")
        if code == "te":
            from indic_transliteration.sanscript import transliterate

            s = transliterate(s, "devanagari", "telugu")
        elif code in st.OTHER_SCRIPTS:
            s = st.to_script(s, code)
        fix = getattr(L, "fix", None)
        return fix(s) if fix else s

    def typed_name(raw: Any) -> str:
        """A person's name typed in English."""
        s = str(raw or "").strip()
        if not s or not st._has_latin(s):
            return s
        if code == "en":
            return title_case(s)
        own = getattr(L, "NAME_WORDS", {})
        if code == "te":
            return " ".join(own.get(w.lower()) or st.latin_to_script(w, st.TE) for w in s.split())
        if own:
            return " ".join(own.get(w.lower()) or to_script(st.latin_to_script(w, st.DEV, final_virama))
                            for w in s.split())
        return to_script(st.latin_to_script(s, st.DEV, final_virama))

    def line(key: str, **slots: str) -> str:
        """The language's line for `key` (its _f form for a woman, if it has one), with the slots filled.
        Empty when the line is missing or a slot is empty."""
        tpl = (W.get(f"{key}_f") if female else None) or W.get(key) or ""
        if not tpl or any(not str(v or "").strip() for v in slots.values()):
            return ""
        return tpl.format(**slots)

    def table_word(table_name: str, index: int) -> str:
        """yoga / karana / samvatsara: the language's own table if it has one, else from Devanagari."""
        own = getattr(L, table_name, None)
        if own:
            return own[index]
        if code == "te":
            return getattr(st, table_name)[st.TE][index]
        return to_script(getattr(st, table_name)[st.DEV][index])

    # --- Person and family
    name = typed_name(data.get("user_name_raw") or data.get("user_name"))
    gotra_raw = data.get("gotram_raw") or data.get("gotram") or ""
    if not str(gotra_raw).strip():
        gotra = ""
    elif code == "te":
        gotra = st.gotra_word(gotra_raw, st.TE)
    else:
        dev = st.gotra_word(gotra_raw, st.DEV)
        gotra = to_script(dev) if dev and not st._has_latin(dev) else typed_name(gotra_raw)

    def star_or_sign(raw: Any, aliases: Dict[str, int], own: List[str], dev_word) -> str:
        s = str(raw or "").strip()
        if not s:
            return ""
        idx = aliases.get(st._key(s))
        if idx is not None:
            return own[idx]
        return s if not st._has_latin(s) else to_script(dev_word(s, st.DEV))

    birth_nak = star_or_sign(
        data.get("birth_nakshatra_raw") or data.get("birth_nakshatra"),
        st._NAKSHATRA_ALIASES, L.NAKSHATRA, st.nakshatra_word,
    )
    birth_rashi = star_or_sign(
        data.get("birth_rashi_raw") or data.get("birth_rashi"), st._RASHI_ALIASES, L.RASHI, st.rashi_word
    )

    spouse = ""
    others: List[str] = []
    for m in data.get("family_members") or []:
        n = typed_name(m.get("name_raw") or m.get("name") or "")
        if not n:
            continue
        rel = str(m.get("relation_raw") or m.get("relation") or "").strip().lower()
        if rel in st._SPOUSE_RELATIONS and not spouse:
            spouse = n
        else:
            others.append(n)
    if len(others) > 1:
        others_text = ", ".join(others[:-1]) + W["list_and"] + others[-1]
    else:
        others_text = "".join(others)

    # --- Place
    try:
        in_india = "भरतखण्डे" in st.geo_reference_line(data, st.DEV, "sa")
    except Exception:
        in_india = True
    country_raw = str(data.get("location_country") or "").strip()
    if code == "en":
        country = _COUNTRY_EN.get(_place_key(country_raw)) or title_case(country_raw)
    elif st._has_latin(country_raw):
        dev = _COUNTRY_DEV.get(_place_key(country_raw))
        country = to_script(dev) if dev else typed_name(country_raw)
    else:
        country = country_raw

    city_raw = data.get("location_city_raw") or data.get("location_city") or ""
    if not str(city_raw).strip():
        city = ""
    elif code == "en":
        city = title_case(str(city_raw))
    elif getattr(L, "CITY", {}).get(_place_key(city_raw)):
        city = L.CITY[_place_key(city_raw)]
    elif code == "te":
        city = st.city_word(city_raw, st.TE)
    else:
        dev = st.city_word(city_raw, st.DEV, final_virama)
        city = to_script(dev) if not st._has_latin(dev) else typed_name(city_raw)

    feature = ""
    for key in ("nearby_ocean", "nearby_sea", "nearby_river", "nearby_mountain"):
        v = re.sub(r"(?i)\bmountains\b", "mountain", str(data.get(key) or "").strip())
        if not v:
            continue
        shore = _SHORE_LINES.get(_place_key(v), {}).get(code)
        if shore and key in ("nearby_ocean", "nearby_sea"):
            feature = shore
            break
        if _NOT_SEA_OR_RIVER.search(v):
            if code == "en" and key in ("nearby_ocean", "nearby_sea") and re.search(r"(?i)\b(gulf|bay) of\b", v):
                feature = "on the shore of the " + re.sub(r"\b(Of|The)\b", lambda m: m.group(1).lower(), title_case(v)) + ","
                break
            continue
        if code == "en":
            n = title_case(re.sub(r"(?i)\b(river|nadi|nadee|ocean|sea|mountain|mount|hills?|lake)\b", "", v).strip())
        else:
            sea = _SEA_DEV.get(_place_key(re.sub(r"(?i)\b(sea|ocean)\b", "", v)))
            if key in ("nearby_ocean", "nearby_sea") and sea:
                n = to_script(sea)
            elif code == "te":
                n = st._feature_name(v, st.TE)
            else:
                dev = st._feature_name(v, st.DEV)
                n = to_script(dev) if not st._has_latin(dev) else typed_name(dev)
        feature = line(key.replace("nearby_", ""), name=n)
        if feature:
            break

    # --- Calendar (as panchang_words: the ritu goes with the month that is named)
    p = panchang or {}
    masa_index = int(p.get("masa_index", 0)) % 12
    ritu_index = int(p.get("ritu_index", masa_index // 2)) % 6
    paksha_en = p.get("paksha") or "Shukla"
    adhika = bool(p.get("adhika_masa"))
    nija = bool(p.get("nija_masa"))
    if code in _PURNIMANTA and paksha_en == "Krishna" and not adhika:
        masa_index = (masa_index + 1) % 12
        nija = False
        ritu_index = masa_index // 2
    masa = L.MASA[masa_index]
    if adhika:
        masa = L.ADHIKA.format(masa=masa)
    elif nija:
        masa = L.NIJA.format(masa=masa)
    t = int(p.get("tithi_index", 1))
    tithi = L.TITHI[14 if t == 15 else 15 if t == 30 else (t - 1) % 15]
    vara = L.VARA[int(p.get("vara_index", 0)) % 7]
    nakshatra = L.NAKSHATRA[int(p.get("nakshatra_index", 0)) % 27]
    yoga = table_word("YOGA", int(p.get("yoga_index", 0)) % 27)
    karana_en = p.get("karana") or ""
    karana = table_word("KARANA", st._KARANA_EN.index(karana_en)) if karana_en in st._KARANA_EN else ""
    samvatsara = table_word("SAMVATSARA", int(p.get("samvatsara_index", 0)) % 60)
    ayana = L.AYANA.get(p.get("ayana") or "", "")
    ritu = L.RITU[ritu_index]
    paksha = L.PAKSHA.get(paksha_en, "")

    # --- Pooja
    low = (pooja_name or "").lower()
    deity_key = next((key for words, key in _DEITY_KEYS if any(w in low for w in words)), "")
    deity = L.DEITY.get(deity_key, "") if deity_key else ""
    lakshmi = "lakshmi" in low and "kubera" not in low
    if "tarpan" in low:
        closing = line("close_tarpan")
    elif "homam" in low or "homa" in low or "havan" in low:
        closing = line("close_homa")
    else:
        closing = line("close_pooja")
    intent_key = str(data.get("sankalpa_intent") or "general").strip().lower()
    intent = line(f"intent_{intent_key if intent_key in _INTENTS else 'general'}")

    if birth_nak and birth_rashi:
        birth = line("birth_both", nakshatra=birth_nak, rashi=birth_rashi)
    else:
        birth = line("birth_nakshatra", nakshatra=birth_nak) or line("birth_rashi", rashi=birth_rashi)

    blocks = [
        [line("invocation_lakshmi" if lakshmi else "invocation")],
        [line(k) for k in ("opening", "muhurta", "vishnu", "brahma", "kalpa", "manvantara", "kaliyuga")],
        [line("bharat") if in_india else line("country", country=country), line("city", city=city), feature],
        [
            line("calendar"),
            line("samvatsara", samvatsara=samvatsara),
            line("ayana_ritu", ayana=ayana, ritu=ritu),
            line("masa_paksha", masa=masa, paksha=paksha),
            line("tithi_vara", tithi=tithi, vara=vara),
            line("nakshatra_yoga_karana", nakshatra=nakshatra, yoga=yoga, karana=karana)
            or line("nakshatra_yoga", nakshatra=nakshatra, yoga=yoga),
            line("good_day"),
        ],
        [
            line("karta", name=name, gotra=gotra) or line("karta_no_gotra", name=name),
            birth,
            line("with_husband" if female else "with_wife", name=spouse),
            line("with_others", names=others_text),
            line("family"),
            intent,
            line("purusharthas"),
        ],
        [line("to_please", deity=deity), closing],
    ]
    text = "\n\n".join("\n".join(l for l in block if l and l.strip()) for block in blocks if any(block))
    highlights = [n for n in [name, spouse, *others] if n]
    return text, highlights
