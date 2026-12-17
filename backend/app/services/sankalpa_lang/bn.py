"""The sankalpam in Bengali (standard written Bengali, চলিত ভাষা), with the Bengali month, tithi,
nakshatra and rashi names. Draft: to be checked by someone who knows the language (RULEBOOK section 5)."""
import re

LINES = {
    "list_and": " ও ",
    "invocation": "ওঁ, শ্রী মহাগণপতিকে প্রণাম।",
    "invocation_lakshmi": "ওঁ, শ্রী মহালক্ষ্মীকে প্রণাম।",
    "opening": "আমার সমস্ত পাপ নাশের জন্য এবং শ্রী পরমেশ্বরের প্রীতির জন্য,",
    "muhurta": "এই শুভ ও মঙ্গলময় মুহূর্তে,",
    "vishnu": "ভগবান মহাবিষ্ণুর আজ্ঞায় চালিত এই জগতে,",
    "brahma": "আজ, ব্রহ্মার আয়ুর দ্বিতীয় পরার্ধে,",
    "kalpa": "শ্বেতবরাহ কল্পে,",
    "manvantara": "বৈবস্বত মন্বন্তরে,",
    "kaliyuga": "আটাশতম কলিযুগের প্রথম চরণে,",
    "bharat": "জম্বুদ্বীপের ভারতবর্ষের ভরতখণ্ডে, মেরু পর্বতের দক্ষিণ ভাগে,",
    "country": "{country} দেশে,",
    "city": "{city} শহরে,",
    "river": "{name} নদীর তীরে,",
    "sea": "{name} সাগরের তীরে,",
    "ocean": "{name} মহাসাগরের তীরে,",
    "mountain": "{name} পর্বতের কাছে,",
    "calendar": "আজকের চান্দ্র পঞ্জিকা অনুসারে,",
    "samvatsara": "শ্রী {samvatsara} নামক সংবৎসরে,",
    "ayana_ritu": "{ayana} কালে, {ritu} ঋতুতে,",
    "masa_paksha": "{masa} মাসের {paksha} পক্ষে,",
    # A day name is said without a case ending in Bengali ("বৃহস্পতিবার যাব")
    "tithi_vara": "{tithi} তিথিতে, {vara},",
    "nakshatra_yoga_karana": "{nakshatra} নক্ষত্রে, {yoga} যোগে ও {karana} করণে,",
    "nakshatra_yoga": "{nakshatra} নক্ষত্রে ও {yoga} যোগে,",
    "good_day": "এমন শুভ গুণে পূর্ণ এই পুণ্য তিথিতে,",
    # Bengali verbs and "গোত্রের" are the same for a man and a woman: no _f lines
    "karta": "আমি, {gotra} গোত্রের {name},",
    "karta_no_gotra": "আমি, {name},",
    "birth_both": "যার জন্ম {nakshatra} নক্ষত্রে ও {rashi} রাশিতে,",
    "birth_nakshatra": "যার জন্ম {nakshatra} নক্ষত্রে,",
    "birth_rashi": "যার জন্ম {rashi} রাশিতে,",
    # "সহ" follows the name as it is (no case ending to fit to the name)
    "with_wife": "আমার সহধর্মিণী {name} সহ,",
    "with_husband": "আমার স্বামী {name} সহ,",
    "with_others": "{names} সহ,",
    "family": "সপরিবারে,",
    "intent_general": "কুশল, স্থিরতা, ধৈর্য, জয়, নির্ভীকতা, দীর্ঘায়ু, সুস্বাস্থ্য ও সমৃদ্ধি বৃদ্ধির জন্য,",
    "intent_health": "দীর্ঘায়ু, সুস্বাস্থ্য ও সমৃদ্ধি বৃদ্ধির জন্য,",
    "intent_wealth": "ধনধান্য ও সমৃদ্ধি বৃদ্ধির জন্য,",
    "intent_papam": "সমস্ত পাপ থেকে মুক্তির জন্য,",
    "intent_business": "ব্যবসার উন্নতির জন্য,",
    "purusharthas": "এবং ধর্ম, অর্থ, কাম ও মোক্ষ, এই চার পুরুষার্থ লাভের জন্য,",
    # -কে is the same after every name (মহাগণপতিকে, সত্যনারায়ণকে), so DEITY stays the plain name
    "to_please": "{deity}কে প্রসন্ন করতে,",
    "close_pooja": "যথাশক্তি ধ্যান, আবাহন প্রভৃতি ষোড়শ উপচারে পূজা করার সংকল্প করছি।",
    "close_tarpan": "পিতৃপুরুষদের উদ্দেশে তর্পণ করার সংকল্প করছি।",
    "close_homa": "যথাশক্তি হোম করার সংকল্প করছি।",
}

MASA = [
    "চৈত্র", "বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র",
    "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন",
]
ADHIKA = "অধিক {masa}"
NIJA = "নিজ {masa}"
TITHI = [
    "প্রতিপদ", "দ্বিতীয়া", "তৃতীয়া", "চতুর্থী", "পঞ্চমী", "ষষ্ঠী", "সপ্তমী", "অষ্টমী",
    "নবমী", "দশমী", "একাদশী", "দ্বাদশী", "ত্রয়োদশী", "চতুর্দশী", "পূর্ণিমা", "অমাবস্যা",
]
VARA = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"]
# As Bengali panjikas write them (পুষ্যা, হস্তা, মূলা, শ্রবণা)
NAKSHATRA = [
    "অশ্বিনী", "ভরণী", "কৃত্তিকা", "রোহিণী", "মৃগশিরা", "আর্দ্রা", "পুনর্বসু", "পুষ্যা", "অশ্লেষা",
    "মঘা", "পূর্বফাল্গুনী", "উত্তরফাল্গুনী", "হস্তা", "চিত্রা", "স্বাতী", "বিশাখা", "অনুরাধা",
    "জ্যেষ্ঠা", "মূলা", "পূর্বাষাঢ়া", "উত্তরাষাঢ়া", "শ্রবণা", "ধনিষ্ঠা", "শতভিষা",
    "পূর্বভাদ্রপদ", "উত্তরভাদ্রপদ", "রেবতী",
]
RASHI = ["মেষ", "বৃষ", "মিথুন", "কর্কট", "সিংহ", "কন্যা", "তুলা", "বৃশ্চিক", "ধনু", "মকর", "কুম্ভ", "মীন"]
# The six Bengali seasons (ষড়ঋতু); শিশির is called শীত
RITU = ["বসন্ত", "গ্রীষ্ম", "বর্ষা", "শরৎ", "হেমন্ত", "শীত"]
AYANA = {"Uttarayana": "উত্তরায়ণ", "Dakshinayana": "দক্ষিণায়ন"}
PAKSHA = {"Shukla": "শুক্ল", "Krishna": "কৃষ্ণ"}
DEITY = {
    "lakshmi_kubera": "শ্রী লক্ষ্মী ও কুবের",
    "mrityunjaya": "ভগবান মৃত্যুঞ্জয়",
    "satyanarayana": "ভগবান সত্যনারায়ণ",
    "ganapati": "শ্রী মহাগণপতি",
    "lakshmi": "মা মহালক্ষ্মী",
    "shiva": "ভগবান সাম্ব সদাশিব",
    "kali": "মা কালী",
    "durga": "মা দুর্গা",
    "saraswati": "মা সরস্বতী",
    "hanuman": "শ্রী হনুমান",
    "navagraha": "নবগ্রহ",
    "ayur_devata": "আয়ুর্দেবতা",
    "vastu_purusha": "বাস্তুপুরুষ",
    "vishnu": "ভগবান মহাবিষ্ণু",
}

YOGA = [
    "বিষ্কম্ভ", "প্রীতি", "আয়ুষ্মান", "সৌভাগ্য", "শোভন", "অতিগণ্ড", "সুকর্মা", "ধৃতি", "শূল", "গণ্ড",
    "বৃদ্ধি", "ধ্রুব", "ব্যাঘাত", "হর্ষণ", "বজ্র", "সিদ্ধি", "ব্যতীপাত", "বরীয়ান", "পরিঘ", "শিব",
    "সিদ্ধ", "সাধ্য", "শুভ", "শুক্ল", "ব্রহ্ম", "ঐন্দ্র", "বৈধৃতি",
]
# The same order as sankalpa_text._KARANA_EN
KARANA = ["বব", "বালব", "কৌলব", "তৈতিল", "গর", "বণিজ", "বিষ্টি", "শকুনি", "চতুষ্পদ", "নাগ", "কিংস্তুঘ্ন"]
SAMVATSARA = [
    "প্রভব", "বিভব", "শুক্ল", "প্রমোদ", "প্রজাপতি", "অঙ্গিরা", "শ্রীমুখ", "ভাব", "যুব", "ধাতা",
    "ঈশ্বর", "বহুধান্য", "প্রমাথী", "বিক্রম", "বৃষ", "চিত্রভানু", "সুভানু", "তারণ", "পার্থিব", "ব্যয়",
    "সর্বজিৎ", "সর্বধারী", "বিরোধী", "বিকৃতি", "খর", "নন্দন", "বিজয়", "জয়", "মন্মথ", "দুর্মুখ",
    "হেমলম্বী", "বিলম্বী", "বিকারী", "শার্বরী", "প্লব", "শুভকৃৎ", "শোভকৃৎ", "ক্রোধী", "বিশ্বাবসু", "পরাভব",
    "প্লবঙ্গ", "কীলক", "সৌম্য", "সাধারণ", "বিরোধকৃৎ", "পরিধাবী", "প্রমাদী", "আনন্দ", "রাক্ষস", "নল",
    "পিঙ্গল", "কালযুক্ত", "সিদ্ধার্থী", "রৌদ্র", "দুর্মতি", "দুন্দুভি", "রুধিরোদ্গারী", "রক্তাক্ষী", "ক্রোধন", "অক্ষয়",
]

# Bengali writes ঙ্গ, ঞ্চ as letters (গঙ্গা, পঞ্চমী)
ANUSVARA = False

# ---------------------------------------------------------------------------
# Names written from Devanagari (people, gotras, cities, countries, seas)
# ---------------------------------------------------------------------------

# Common names typed in English that letter-by-letter writing gets wrong (vowel length, ষ, ৎ, the
# Bengali way of writing a surname), one word each: "Ravi Das" -> রবি দাস
_NAMES = {
    "chatterjee": "চ্যাটার্জি", "chatterji": "চ্যাটার্জি", "chattopadhyay": "চট্টোপাধ্যায়",
    "banerjee": "ব্যানার্জি", "banerji": "ব্যানার্জি", "bandyopadhyay": "বন্দ্যোপাধ্যায়",
    "mukherjee": "মুখার্জি", "mukherji": "মুখার্জি", "mukhopadhyay": "মুখোপাধ্যায়",
    "ganguly": "গাঙ্গুলি", "ganguli": "গাঙ্গুলি", "gangopadhyay": "গঙ্গোপাধ্যায়",
    "bhattacharya": "ভট্টাচার্য", "bhattacharyya": "ভট্টাচার্য", "bhattacharjee": "ভট্টাচার্য",
    "chakraborty": "চক্রবর্তী", "chakrabarti": "চক্রবর্তী", "chakravarty": "চক্রবর্তী",
    "ghosh": "ঘোষ", "bose": "বসু", "basu": "বসু", "das": "দাস", "dash": "দাশ", "dutta": "দত্ত",
    "datta": "দত্ত", "roy": "রায়", "ray": "রায়", "sarkar": "সরকার", "mitra": "মিত্র", "saha": "সাহা",
    "mondal": "মণ্ডল", "mandal": "মণ্ডল", "majumdar": "মজুমদার", "mazumdar": "মজুমদার", "pal": "পাল",
    "paul": "পাল", "biswas": "বিশ্বাস", "dey": "দে", "guha": "গুহ", "sengupta": "সেনগুপ্ত",
    "dasgupta": "দাশগুপ্ত", "gupta": "গুপ্ত", "mishra": "মিশ্র", "chowdhury": "চৌধুরী",
    "choudhury": "চৌধুরী", "goswami": "গোস্বামী", "adhikari": "অধিকারী", "bhowmik": "ভৌমিক",
    "hazra": "হাজরা", "nandi": "নন্দী", "mallick": "মল্লিক", "mallik": "মল্লিক", "halder": "হালদার",
    "maity": "মাইতি", "samanta": "সামন্ত", "lahiri": "লাহিড়ী", "bagchi": "বাগচী", "sanyal": "সান্যাল",
    "moitra": "মৈত্র", "maitra": "মৈত্র",
    # gotras that Bengal has and the gotra table does not
    "sabarna": "সাবর্ণ", "savarna": "সাবর্ণ", "alambayan": "আলম্বায়ন",
    # given names
    "subhash": "সুভাষ", "subhas": "সুভাষ", "debashis": "দেবাশিস", "debasish": "দেবাশিস",
    "sourav": "সৌরভ", "saurav": "সৌরভ", "partha": "পার্থ", "soumya": "সৌম্য", "mousumi": "মৌসুমী",
    "moumita": "মৌমিতা", "tapas": "তাপস", "biswajit": "বিশ্বজিৎ", "anirban": "অনির্বাণ",
    "abhijit": "অভিজিৎ", "arijit": "অরিজিৎ", "indrajit": "ইন্দ্রজিৎ", "satyajit": "সত্যজিৎ",
    "surajit": "সুরজিৎ", "sujit": "সুজিত", "ranjit": "রঞ্জিত", "indranil": "ইন্দ্রনীল", "joy": "জয়", "rajib": "রাজীব",
    "rajiv": "রাজীব", "ashutosh": "আশুতোষ", "abhishek": "অভিষেক", "amitabh": "অমিতাভ",
    "subrata": "সুব্রত", "debabrata": "দেবব্রত", "sukanta": "সুকান্ত", "prasanta": "প্রশান্ত",
    "prashanta": "প্রশান্ত", "sushanta": "সুশান্ত", "sujata": "সুজাতা", "puja": "পূজা", "kali": "কালী",
    "ganga": "গঙ্গা",
    # Odia and other names often heard in Bengal
    "jagannath": "জগন্নাথ", "mohanty": "মহান্তি", "patnaik": "পট্টনায়ক", "pattanaik": "পট্টনায়ক",
    "nath": "নাথ", "panda": "পণ্ডা", "sahu": "সাহু", "nayak": "নায়ক", "pradhan": "প্রধান",
    "tripathy": "ত্রিপাঠী", "tripathi": "ত্রিপাঠী", "acharya": "আচার্য", "sasmita": "সস্মিতা",
    "pandey": "পাণ্ডে", "shukla": "শুক্লা", "srivastava": "শ্রীবাস্তব", "yadav": "যাদব",
    "singh": "সিং", "agarwal": "আগরওয়াল", "jain": "জৈন", "shah": "শাহ", "patel": "প্যাটেল",
    "reddy": "রেড্ডি", "rao": "রাও", "iyer": "আইয়ার", "nair": "নায়ার", "menon": "মেনন",
    "sahoo": "সাহু", "swain": "স্বাইন", "smruti": "স্মৃতি", "smriti": "স্মৃতি", "surya": "সূর্য",
}

# Places typed in English, the whole name: cities, rivers, the sea's or ocean's own name, countries
_PLACES = {
    "kolkata": "কলকাতা", "calcutta": "কলকাতা", "howrah": "হাওড়া", "siliguri": "শিলিগুড়ি",
    "durgapur": "দুর্গাপুর", "asansol": "আসানসোল", "kharagpur": "খড়গপুর", "dhaka": "ঢাকা",
    "bhubaneswar": "ভুবনেশ্বর", "bhubaneshwar": "ভুবনেশ্বর", "cuttack": "কটক", "delhi": "দিল্লি",
    "new delhi": "নয়াদিল্লি", "mumbai": "মুম্বই", "chennai": "চেন্নাই", "bengaluru": "বেঙ্গালুরু",
    "bangalore": "বেঙ্গালুরু", "hyderabad": "হায়দরাবাদ", "pune": "পুনে", "new york": "নিউ ইয়র্ক",
    "new jersey": "নিউ জার্সি", "london": "লন্ডন", "toronto": "টরন্টো", "chicago": "শিকাগো",
    "houston": "হিউস্টন", "dallas": "ডালাস", "san francisco": "সান ফ্রান্সিসকো", "sydney": "সিডনি",
    "melbourne": "মেলবোর্ন", "singapore": "সিঙ্গাপুর", "dubai": "দুবাই", "patna": "পাটনা",
    "ranchi": "রাঁচি", "guwahati": "গুয়াহাটি", "jamshedpur": "জামশেদপুর", "sambalpur": "সম্বলপুর",
    "rourkela": "রৌরকেলা", "balasore": "বালেশ্বর",
    # rivers
    "hooghly": "হুগলি", "hugli": "হুগলি", "damodar": "দামোদর", "teesta": "তিস্তা",
    "rupnarayan": "রূপনারায়ণ", "mahanadi": "মহানদী",
    # mountains
    "himalaya": "হিমালয়", "himalayas": "হিমালয়",
    # seas and oceans, the part before "sea" / "ocean"
    "arabian": "আরব", "indian": "ভারত", "atlantic": "আটলান্টিক", "caribbean": "ক্যারিবিয়ান",
    "andaman": "আন্দামান", "laccadive": "লাক্ষাদ্বীপ", "arctic": "সুমেরু", "southern": "দক্ষিণ",
    # countries
    "united states": "আমেরিকা", "united states of america": "আমেরিকা", "usa": "আমেরিকা",
    "america": "আমেরিকা", "england": "ইংল্যান্ড", "canada": "কানাডা", "australia": "অস্ট্রেলিয়া",
    "new zealand": "নিউজিল্যান্ড", "malaysia": "মালয়েশিয়া", "united arab emirates": "সংযুক্ত আরব আমিরাত",
    "uae": "সংযুক্ত আরব আমিরাত", "germany": "জার্মানি", "france": "ফ্রান্স", "netherlands": "নেদারল্যান্ডস",
    "ireland": "আয়ারল্যান্ড", "italy": "ইতালি", "switzerland": "সুইজারল্যান্ড",
    "south africa": "দক্ষিণ আফ্রিকা", "bangladesh": "বাংলাদেশ", "saudi arabia": "সৌদি আরব",
    "kuwait": "কুয়েত", "qatar": "কাতার", "bahrain": "বাহরাইন", "indonesia": "ইন্দোনেশিয়া",
    "kenya": "কেনিয়া", "mauritius": "মরিশাস", "thailand": "থাইল্যান্ড", "fiji": "ফিজি",
    "tanzania": "তানজানিয়া", "uganda": "উগান্ডা", "guyana": "গায়ানা", "suriname": "সুরিনাম",
    "trinidad and tobago": "ত্রিনিদাদ ও টোবাগো",
}

_NASALS = (
    # ং or ন্ before a stop -> that stop's own nasal: গংগা -> গঙ্গা, সংজয -> সঞ্জয, পাংডে -> পাণ্ডে,
    # আনংদ -> আনন্দ, চংপা -> চম্পা. ং stays before য র ল ব শ ষ স হ (সংযুক্ত, সংবাদ, সিংহ).
    ("(?:ং|ন্)(?=[কখগঘ])", "ঙ্"),
    ("(?:ং|ন্)(?=[চছজঝ])", "ঞ্"),
    ("ং(?=[টঠডঢ])", "ণ্"),
    ("ং(?=[তথদধন])", "ন্"),
    ("ং(?=[পফভম])", "ম্"),
)


def _script_rules(s: str) -> str:
    """Bengali spelling of a word written letter by letter from Devanagari."""
    for pattern, nasal in _NASALS:
        s = re.sub(pattern, nasal, s)
    # খণ্ড-ত: ত with hasanta before a letter it does not join (বত্স -> বৎস, উত্পল -> উৎপল)
    s = re.sub("ত্(?=[ক-হ])(?![তথনবমযর])", "ৎ", s)
    # য after a vowel is the y-glide য় (প্রিযা -> প্রিয়া, বিজয -> বিজয়); য-ফলা, a word's first
    # letter and য after ং (সংযুক্ত) stay য
    s = re.sub("(?<=[^\\s\u09cd\u0982-])\u09af(?!\u09bc)", "\u09af\u09bc", s)
    return s


_known = None


def _known_forms():
    """{written form: Bengali} for _NAMES (one word) and _PLACES (the whole name), made the way the
    builder writes them, so the table follows any change to the Devanagari tables or rules."""
    global _known
    if _known is None:
        words, whole = {}, {}
        try:
            from app.services import sankalpa_text as st
            from app.services import sankalpa_translate as tr

            def written(dev):
                s = tr.natural_devanagari(dev, anusvara=False).replace("ॉ", "ा").replace("ऑ", "आ")
                return _script_rules(st.to_script(s, "bn"))

            for en, bn in _NAMES.items():
                words.setdefault(written(st.latin_to_script(en, st.DEV)), bn)
            country = getattr(tr, "_COUNTRY_DEV", {})
            sea = getattr(tr, "_SEA_DEV", {})
            for en, bn in _PLACES.items():
                for dev in (st.latin_to_script(en, st.DEV), st.city_word(en, st.DEV),
                            st._feature_name(en, st.DEV), country.get(en), sea.get(en)):
                    if dev and not st._has_latin(dev):
                        whole.setdefault(written(dev), bn)
        except Exception:
            pass
        _known = (words, whole)
    return _known


def fix(s: str) -> str:
    """Bengali written letter by letter from Devanagari -> the way Bengali is written, then the
    usual Bengali form of a known name or place (মিশ্রা -> মিশ্র, নেব যোর্ক -> নিউ ইয়র্ক)."""
    s = _script_rules(s)
    words, whole = _known_forms()
    if s in whole:
        return whole[s]
    return " ".join(words.get(w, w) for w in s.split(" "))
