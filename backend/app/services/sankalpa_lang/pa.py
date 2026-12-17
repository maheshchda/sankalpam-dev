"""The sankalpam in Punjabi (Gurmukhi), with the Punjabi month, day and tithi names.
Draft: to be checked by someone who knows the language (RULEBOOK section 5)."""
import re

LINES = {
    "list_and": " ਅਤੇ ",
    "invocation": "ਓਮ। ਸ੍ਰੀ ਮਹਾਗਣਪਤੀ ਨੂੰ ਨਮਸਕਾਰ।",
    "invocation_lakshmi": "ਓਮ। ਸ੍ਰੀ ਮਹਾਲਕਸ਼ਮੀ ਨੂੰ ਨਮਸਕਾਰ।",
    "opening": "ਆਪਣੇ ਸਾਰੇ ਪਾਪਾਂ ਦੇ ਨਾਸ਼ ਲਈ ਅਤੇ ਸ੍ਰੀ ਪਰਮੇਸ਼ਰ ਦੀ ਪ੍ਰਸੰਨਤਾ ਲਈ,",
    "muhurta": "ਇਸ ਸ਼ੁਭ ਅਤੇ ਮੰਗਲਮਈ ਮਹੂਰਤ ਵਿੱਚ,",
    "vishnu": "ਭਗਵਾਨ ਮਹਾਂਵਿਸ਼ਨੂੰ ਦੇ ਹੁਕਮ ਨਾਲ ਚੱਲ ਰਹੇ ਇਸ ਸੰਸਾਰ ਵਿੱਚ,",
    "brahma": "ਅੱਜ, ਬ੍ਰਹਮਾ ਜੀ ਦੀ ਉਮਰ ਦੇ ਦੂਜੇ ਪਰਾਰਧ ਵਿੱਚ,",
    "kalpa": "ਸ਼ਵੇਤਵਰਾਹ ਕਲਪ ਵਿੱਚ,",
    "manvantara": "ਵੈਵਸਵਤ ਮਨਵੰਤਰ ਵਿੱਚ,",
    "kaliyuga": "ਅਠਾਈਵੇਂ ਕਲਯੁਗ ਦੇ ਪਹਿਲੇ ਚਰਨ ਵਿੱਚ,",
    "bharat": "ਜੰਬੂਦੀਪ ਦੇ ਭਾਰਤਵਰਸ਼ ਦੇ ਭਰਤਖੰਡ ਵਿੱਚ, ਮੇਰੂ ਪਰਬਤ ਦੇ ਦੱਖਣੀ ਪਾਸੇ,",
    "country": "{country} ਦੇਸ਼ ਵਿੱਚ,",
    "city": "{city} ਸ਼ਹਿਰ ਵਿੱਚ,",
    "river": "{name} ਨਦੀ ਦੇ ਕੰਢੇ,",
    "sea": "{name} ਸਮੁੰਦਰ ਦੇ ਕੰਢੇ,",
    "ocean": "{name} ਮਹਾਂਸਾਗਰ ਦੇ ਕੰਢੇ,",
    "mountain": "{name} ਪਰਬਤ ਦੇ ਨੇੜੇ,",
    "calendar": "ਅੱਜ ਦੇ ਚੰਦਰ ਪੰਚਾਂਗ ਅਨੁਸਾਰ,",
    "samvatsara": "ਸ੍ਰੀ {samvatsara} ਨਾਮ ਦੇ ਸੰਮਤ ਵਿੱਚ,",
    "ayana_ritu": "{ayana} ਵਿੱਚ, {ritu} ਰੁੱਤ ਵਿੱਚ,",
    "masa_paksha": "{masa} ਮਹੀਨੇ ਦੇ {paksha} ਪੱਖ ਵਿੱਚ,",
    "tithi_vara": "{tithi} ਤਿਥੀ ਨੂੰ, {vara} ਦੇ ਦਿਨ,",
    "nakshatra_yoga_karana": "{nakshatra} ਨਛੱਤਰ, {yoga} ਯੋਗ ਅਤੇ {karana} ਕਰਣ ਵਿੱਚ,",
    "nakshatra_yoga": "{nakshatra} ਨਛੱਤਰ ਅਤੇ {yoga} ਯੋਗ ਵਿੱਚ,",
    "good_day": "ਅਜਿਹੇ ਸ਼ੁਭ ਗੁਣਾਂ ਵਾਲੇ ਇਸ ਪਵਿੱਤਰ ਦਿਨ,",
    "karta": "ਮੈਂ, {gotra} ਗੋਤਰ ਦਾ {name},",
    "karta_f": "ਮੈਂ, {gotra} ਗੋਤਰ ਦੀ {name},",
    "karta_no_gotra": "ਮੈਂ, {name},",
    "birth_both": "ਜਿਸ ਦਾ ਜਨਮ {nakshatra} ਨਛੱਤਰ ਅਤੇ {rashi} ਰਾਸ਼ੀ ਵਿੱਚ ਹੋਇਆ,",
    "birth_nakshatra": "ਜਿਸ ਦਾ ਜਨਮ {nakshatra} ਨਛੱਤਰ ਵਿੱਚ ਹੋਇਆ,",
    "birth_rashi": "ਜਿਸ ਦਾ ਜਨਮ {rashi} ਰਾਸ਼ੀ ਵਿੱਚ ਹੋਇਆ,",
    "with_wife": "ਆਪਣੀ ਧਰਮ ਪਤਨੀ {name} ਨਾਲ,",
    "with_husband": "ਆਪਣੇ ਪਤੀ {name} ਨਾਲ,",
    "with_others": "{names} ਸਮੇਤ,",
    "family": "ਆਪਣੇ ਸਾਰੇ ਪਰਿਵਾਰ ਨਾਲ,",
    "intent_general": "ਸੁੱਖ, ਸਥਿਰਤਾ, ਹੌਸਲੇ, ਜਿੱਤ, ਨਿਡਰਤਾ, ਲੰਮੀ ਉਮਰ, ਚੰਗੀ ਸਿਹਤ ਅਤੇ ਖੁਸ਼ਹਾਲੀ ਦੇ ਵਾਧੇ ਲਈ,",
    "intent_health": "ਲੰਮੀ ਉਮਰ, ਚੰਗੀ ਸਿਹਤ ਅਤੇ ਖੁਸ਼ਹਾਲੀ ਦੇ ਵਾਧੇ ਲਈ,",
    "intent_wealth": "ਧਨ, ਅੰਨ ਅਤੇ ਖੁਸ਼ਹਾਲੀ ਦੇ ਵਾਧੇ ਲਈ,",
    "intent_papam": "ਸਾਰੇ ਪਾਪਾਂ ਤੋਂ ਛੁਟਕਾਰੇ ਲਈ,",
    "intent_business": "ਕਾਰੋਬਾਰ ਦੀ ਤਰੱਕੀ ਲਈ,",
    "purusharthas": "ਅਤੇ ਧਰਮ, ਅਰਥ, ਕਾਮ ਅਤੇ ਮੋਕਸ਼, ਇਨ੍ਹਾਂ ਚਾਰ ਪੁਰਸ਼ਾਰਥਾਂ ਦੀ ਪ੍ਰਾਪਤੀ ਲਈ,",
    "to_please": "{deity} ਦੀ ਪ੍ਰਸੰਨਤਾ ਲਈ,",
    "close_pooja": "ਆਪਣੀ ਸਮਰੱਥਾ ਅਨੁਸਾਰ ਧਿਆਨ, ਆਵਾਹਨ ਆਦਿ ਸੋਲਾਂ ਉਪਚਾਰਾਂ ਨਾਲ ਪੂਜਾ ਕਰਨ ਦਾ ਸੰਕਲਪ ਕਰਦਾ ਹਾਂ।",
    "close_pooja_f": "ਆਪਣੀ ਸਮਰੱਥਾ ਅਨੁਸਾਰ ਧਿਆਨ, ਆਵਾਹਨ ਆਦਿ ਸੋਲਾਂ ਉਪਚਾਰਾਂ ਨਾਲ ਪੂਜਾ ਕਰਨ ਦਾ ਸੰਕਲਪ ਕਰਦੀ ਹਾਂ।",
    "close_tarpan": "ਪਿੱਤਰਾਂ ਦਾ ਤਰਪਣ ਕਰਨ ਦਾ ਸੰਕਲਪ ਕਰਦਾ ਹਾਂ।",
    "close_tarpan_f": "ਪਿੱਤਰਾਂ ਦਾ ਤਰਪਣ ਕਰਨ ਦਾ ਸੰਕਲਪ ਕਰਦੀ ਹਾਂ।",
    "close_homa": "ਆਪਣੀ ਸਮਰੱਥਾ ਅਨੁਸਾਰ ਹਵਨ ਕਰਨ ਦਾ ਸੰਕਲਪ ਕਰਦਾ ਹਾਂ।",
    "close_homa_f": "ਆਪਣੀ ਸਮਰੱਥਾ ਅਨੁਸਾਰ ਹਵਨ ਕਰਨ ਦਾ ਸੰਕਲਪ ਕਰਦੀ ਹਾਂ।",
}

# The Punjabi (Bikrami) month names
MASA = ["ਚੇਤ", "ਵਿਸਾਖ", "ਜੇਠ", "ਹਾੜ੍ਹ", "ਸਾਵਣ", "ਭਾਦੋਂ", "ਅੱਸੂ", "ਕੱਤਕ", "ਮੱਘਰ", "ਪੋਹ", "ਮਾਘ", "ਫੱਗਣ"]
ADHIKA = "ਅਧਿਕ {masa}"
NIJA = "ਨਿੱਜ {masa}"
TITHI = [
    "ਏਕਮ", "ਦੂਜ", "ਤੀਜ", "ਚੌਥ", "ਪੰਚਮੀ", "ਛਠ", "ਸਪਤਮੀ", "ਅਸ਼ਟਮੀ",
    "ਨੌਮੀ", "ਦਸਮੀ", "ਇਕਾਦਸ਼ੀ", "ਦੁਆਦਸ਼ੀ", "ਤੇਰਸ", "ਚੌਦਸ", "ਪੂਰਨਮਾਸ਼ੀ", "ਮੱਸਿਆ",
]
VARA = ["ਐਤਵਾਰ", "ਸੋਮਵਾਰ", "ਮੰਗਲਵਾਰ", "ਬੁੱਧਵਾਰ", "ਵੀਰਵਾਰ", "ਸ਼ੁੱਕਰਵਾਰ", "ਸ਼ਨੀਵਾਰ"]
NAKSHATRA = [
    "ਅਸ਼ਵਨੀ", "ਭਰਣੀ", "ਕ੍ਰਿਤਿਕਾ", "ਰੋਹਿਣੀ", "ਮ੍ਰਿਗਸ਼ਿਰਾ", "ਆਰਦਰਾ", "ਪੁਨਰਵਸੂ", "ਪੁਸ਼ਯ", "ਅਸ਼ਲੇਖਾ",
    "ਮਘਾ", "ਪੂਰਵਾ ਫਾਲਗੁਨੀ", "ਉੱਤਰਾ ਫਾਲਗੁਨੀ", "ਹਸਤ", "ਚਿੱਤਰਾ", "ਸਵਾਤੀ", "ਵਿਸ਼ਾਖਾ", "ਅਨੁਰਾਧਾ",
    "ਜੇਸ਼ਠਾ", "ਮੂਲ", "ਪੂਰਵਾ ਅਸ਼ਾੜ੍ਹਾ", "ਉੱਤਰਾ ਅਸ਼ਾੜ੍ਹਾ", "ਸ਼੍ਰਵਣ", "ਧਨਿਸ਼ਠਾ", "ਸ਼ਤਭਿਸ਼ਾ",
    "ਪੂਰਵਾ ਭਾਦਰਪਦ", "ਉੱਤਰਾ ਭਾਦਰਪਦ", "ਰੇਵਤੀ",
]
RASHI = ["ਮੇਖ", "ਬ੍ਰਿਖ", "ਮਿਥੁਨ", "ਕਰਕ", "ਸਿੰਘ", "ਕੰਨਿਆ", "ਤੁਲਾ", "ਬ੍ਰਿਸ਼ਚਕ", "ਧਨ", "ਮਕਰ", "ਕੁੰਭ", "ਮੀਨ"]
RITU = ["ਬਸੰਤ", "ਗਰਮੀ", "ਵਰਖਾ", "ਸ਼ਰਦ", "ਹੇਮੰਤ", "ਸ਼ਿਸ਼ਿਰ"]
AYANA = {"Uttarayana": "ਉੱਤਰਾਇਣ", "Dakshinayana": "ਦੱਖਣਾਇਣ"}
PAKSHA = {"Shukla": "ਸ਼ੁਕਲ", "Krishna": "ਕ੍ਰਿਸ਼ਨ"}
DEITY = {
    "lakshmi_kubera": "ਸ੍ਰੀ ਲਕਸ਼ਮੀ-ਕੁਬੇਰ",
    "mrityunjaya": "ਭਗਵਾਨ ਮ੍ਰਿਤੁੰਜਯ",
    "satyanarayana": "ਭਗਵਾਨ ਸਤਿਨਾਰਾਇਣ",
    "ganapati": "ਸ੍ਰੀ ਮਹਾਗਣਪਤੀ",
    "lakshmi": "ਮਾਂ ਮਹਾਲਕਸ਼ਮੀ",
    "shiva": "ਭਗਵਾਨ ਸਾਂਬ ਸਦਾਸ਼ਿਵ",
    "kali": "ਮਾਂ ਕਾਲਿਕਾ",
    "durga": "ਮਾਂ ਦੁਰਗਾ",
    "saraswati": "ਮਾਂ ਸਰਸਵਤੀ",
    "hanuman": "ਸ੍ਰੀ ਹਨੂਮਾਨ ਜੀ",
    "navagraha": "ਨੌਂ ਗ੍ਰਹਿ ਦੇਵਤਿਆਂ",
    "ayur_devata": "ਆਯੁਰ ਦੇਵਤਾ",
    "vastu_purusha": "ਵਾਸਤੂ ਪੁਰਖ",
    "vishnu": "ਭਗਵਾਨ ਮਹਾਂਵਿਸ਼ਨੂੰ",
}

_VIRAMA = "\u0a4d"
_CONSONANT = "[\u0a15-\u0a39\u0a59-\u0a5e]\u0a3c?"
# Unaspirated + aspirated written as one doubled sound: ਕ੍ਖ -> ੱਖ
_DOUBLE_ASPIRATE = ("ਕਖ", "ਗਘ", "ਚਛ", "ਜਝ", "ਟਠ", "ਡਢ", "ਤਥ", "ਦਧ", "ਪਫ", "ਬਭ")


def fix(s: str) -> str:
    """Gurmukhi written letter by letter from Devanagari -> the way Punjabi is written:
    no halant (ਸ਼ਰ੍ਮਾ -> ਸ਼ਰਮਾ) except under a joined ਰ (ਪ੍ਰ), addak for a doubled
    sound (ਸਿਦ੍ਧਿ -> ਸਿੱਧੀ), tippi or bindi by the vowel, a long ੀ at the end of a word."""
    s = s.replace("ਜ੍ਞਾ", "ਗਿਆ").replace("ਜ੍ਞ", "ਗਯ")
    # a doubled ਨ / ਮ takes a tippi, not an addak: ਅਨ੍ਨ -> ਅੰਨ
    s = re.sub(f"([ਨਮ]){_VIRAMA}\\1", "\u0a70\\1", s)
    s = re.sub(f"({_CONSONANT}){_VIRAMA}\\1", "\u0a71\\1", s)
    for a, b in _DOUBLE_ASPIRATE:
        s = s.replace(a + _VIRAMA + b, "\u0a71" + b)
    # न्यू -> ਨਿਊ, विद्या -> ਵਿੱਦਿਆ: a joined ਯ before ੂ or ਾ is written ਿਊ, ਿਆ
    s = re.sub(f"({_CONSONANT}){_VIRAMA}ਯੂ", "\\1\u0a3fਊ", s)
    s = re.sub(f"({_CONSONANT}){_VIRAMA}ਯਾ", "\\1\u0a3fਆ", s)
    s = re.sub(f"{_VIRAMA}(?!ਰ)", "", s)
    # tippi after a consonant with no vowel sign, ਿ, ੁ, ੂ (and ਅ ਇ ਉ ਊ); bindi after the rest
    s = re.sub("([\u0a15-\u0a39\u0a59-\u0a5e\u0a3c\u0a3f\u0a41\u0a42\u0a05\u0a07\u0a09\u0a0a])\u0a02", "\\1\u0a70", s)
    s = re.sub("(\u0a3f)(?=$|[\\s,.।-])", "\u0a40", s)
    # ਪ੍ਰਿਯਾ -> ਪ੍ਰਿਆ, ਹਰਿਦਵਾਰ -> ਹਰਿਦੁਆਰ (as Punjabi writes them)
    s = s.replace("\u0a3fਯਾ", "\u0a3fਆ").replace("ਦਵਾਰ", "ਦੁਆਰ")
    s = s.replace("ਅਮੇਰਿਕਾ", "ਅਮਰੀਕਾ")
    return s.replace("ਸ਼੍ਰੀ", "ਸ੍ਰੀ")
