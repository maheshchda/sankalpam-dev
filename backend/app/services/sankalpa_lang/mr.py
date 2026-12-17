"""The sankalpam in Marathi, with the month, tithi and nakshatra names of Marathi panchangs (amanta).
Draft: to be checked by someone who knows the language (RULEBOOK section 5)."""
import re

LINES = {
    "list_and": " आणि ",
    "invocation": "ॐ श्री महागणपतीला नमस्कार।",
    "invocation_lakshmi": "ॐ श्री महालक्ष्मीला नमस्कार।",
    "opening": "माझ्या सर्व पापांच्या नाशासाठी आणि श्री परमेश्वराच्या प्रसन्नतेसाठी,",
    "muhurta": "या शुभ आणि मंगलमय मुहूर्तावर,",
    "vishnu": "भगवान महाविष्णूच्या आज्ञेने चालणाऱ्या या जगात,",
    "brahma": "आज, ब्रह्मदेवाच्या आयुष्याच्या दुसऱ्या परार्धात,",
    "kalpa": "श्वेतवराह कल्पात,",
    "manvantara": "वैवस्वत मन्वंतरात,",
    "kaliyuga": "अठ्ठाविसाव्या कलियुगाच्या पहिल्या चरणात,",
    "bharat": "जंबुद्वीपातील भारतवर्षाच्या भरतखंडात, मेरू पर्वताच्या दक्षिणेला,",
    "country": "{country} देशात,",
    "city": "{city} शहरात,",
    "river": "{name} नदीच्या तीरावर,",
    "sea": "{name} समुद्राच्या किनाऱ्यावर,",
    "ocean": "{name} महासागराच्या किनाऱ्यावर,",
    "mountain": "{name} पर्वताजवळ,",
    "calendar": "सध्या प्रचलित चांद्र पंचांगानुसार,",
    "samvatsara": "श्री {samvatsara} नाम संवत्सरात,",
    # Marathi joins the case ending to the word: दक्षिणायन + ात = दक्षिणायनात, गुरुवार + ी = गुरुवारी
    "ayana_ritu": "{ayana}ात, {ritu} ऋतूत,",
    "masa_paksha": "{masa} मासातील {paksha} पक्षात,",
    "tithi_vara": "{tithi} तिथीला, {vara}ी,",
    "nakshatra_yoga_karana": "{nakshatra} नक्षत्र, {yoga} योग आणि {karana} करण असताना,",
    "nakshatra_yoga": "{nakshatra} नक्षत्र आणि {yoga} योग असताना,",
    "good_day": "अशा शुभ गुणांनी युक्त या पवित्र दिवशी,",
    "karta": "मी, {gotra} गोत्राचा {name},",
    "karta_f": "मी, {gotra} गोत्राची {name},",
    "karta_no_gotra": "मी, {name},",
    "birth_both": "{nakshatra} नक्षत्रावर आणि {rashi} राशीत जन्मलेला,",
    "birth_both_f": "{nakshatra} नक्षत्रावर आणि {rashi} राशीत जन्मलेली,",
    "birth_nakshatra": "{nakshatra} नक्षत्रावर जन्मलेला,",
    "birth_nakshatra_f": "{nakshatra} नक्षत्रावर जन्मलेली,",
    "birth_rashi": "{rashi} राशीत जन्मलेला,",
    "birth_rashi_f": "{rashi} राशीत जन्मलेली,",
    "with_wife": "माझ्या धर्मपत्नी {name} यांच्यासह,",
    "with_husband": "माझे पती {name} यांच्यासह,",
    "with_others": "{names} यांच्यासमवेत,",
    "family": "माझ्या संपूर्ण कुटुंबासह,",
    "intent_general": "कल्याण, स्थैर्य, धैर्य, विजय, निर्भयता, दीर्घायुष्य, उत्तम आरोग्य आणि समृद्धीच्या वृद्धीसाठी,",
    "intent_health": "दीर्घायुष्य, उत्तम आरोग्य आणि समृद्धीच्या वृद्धीसाठी,",
    "intent_wealth": "धन, धान्य आणि समृद्धीच्या वृद्धीसाठी,",
    "intent_papam": "सर्व पापांपासून मुक्तीसाठी,",
    "intent_business": "व्यवसायाच्या भरभराटीसाठी,",
    "purusharthas": "आणि धर्म, अर्थ, काम आणि मोक्ष, या चारही पुरुषार्थांच्या सिद्धीसाठी,",
    # DEITY is already in the genitive (…च्या): Marathi changes the name before च्या
    "to_please": "{deity} प्रसन्नतेसाठी,",
    "close_pooja": "यथाशक्ती ध्यान, आवाहन इत्यादी सोळा उपचारांनी पूजा करण्याचा संकल्प करतो।",
    "close_pooja_f": "यथाशक्ती ध्यान, आवाहन इत्यादी सोळा उपचारांनी पूजा करण्याचा संकल्प करते।",
    "close_tarpan": "पितरांना तर्पण देण्याचा संकल्प करतो।",
    "close_tarpan_f": "पितरांना तर्पण देण्याचा संकल्प करते।",
    "close_homa": "यथाशक्ती होम करण्याचा संकल्प करतो।",
    "close_homa_f": "यथाशक्ती होम करण्याचा संकल्प करते।",
}

MASA = [
    "चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ", "श्रावण", "भाद्रपद",
    "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन",
]
ADHIKA = "अधिक {masa}"
NIJA = "निज {masa}"
TITHI = [
    "प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी",
    "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पौर्णिमा", "अमावास्या",
]
VARA = ["रविवार", "सोमवार", "मंगळवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"]
# As Marathi panchangs name them: मृग, मूळ, शततारका
NAKSHATRA = [
    "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृग", "आर्द्रा", "पुनर्वसू", "पुष्य", "आश्लेषा",
    "मघा", "पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा",
    "ज्येष्ठा", "मूळ", "पूर्वाषाढा", "उत्तराषाढा", "श्रवण", "धनिष्ठा", "शततारका",
    "पूर्वा भाद्रपदा", "उत्तरा भाद्रपदा", "रेवती",
]
RASHI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तूळ", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"]
RITU = ["वसंत", "ग्रीष्म", "वर्षा", "शरद", "हेमंत", "शिशिर"]
AYANA = {"Uttarayana": "उत्तरायण", "Dakshinayana": "दक्षिणायन"}
PAKSHA = {"Shukla": "शुक्ल", "Krishna": "कृष्ण"}
# In the genitive, for "<deity> प्रसन्नतेसाठी"
DEITY = {
    "lakshmi_kubera": "श्री लक्ष्मी-कुबेरांच्या",
    "mrityunjaya": "भगवान मृत्युंजयाच्या",
    "satyanarayana": "भगवान सत्यनारायणाच्या",
    "ganapati": "श्री महागणपतीच्या",
    "lakshmi": "श्री महालक्ष्मीच्या",
    "shiva": "भगवान सांब सदाशिवाच्या",
    "kali": "श्री कालिका मातेच्या",
    "durga": "श्री दुर्गा मातेच्या",
    "saraswati": "श्री सरस्वती देवीच्या",
    "hanuman": "श्री हनुमानाच्या",
    "navagraha": "नवग्रह देवतांच्या",
    "ayur_devata": "आयुर्देवतेच्या",
    "vastu_purusha": "वास्तुपुरुषाच्या",
    "vishnu": "भगवान महाविष्णूच्या",
}

# Places typed in English that come out wrong letter by letter or in the Hindi spelling:
# English name -> Marathi
_COUNTRIES = {
    "united states": "अमेरिका", "united states of america": "अमेरिका", "usa": "अमेरिका", "us": "अमेरिका",
    "america": "अमेरिका", "united kingdom": "ब्रिटन", "uk": "ब्रिटन", "great britain": "ब्रिटन",
    "england": "इंग्लंड", "canada": "कॅनडा", "australia": "ऑस्ट्रेलिया", "new zealand": "न्यूझीलंड",
    "singapore": "सिंगापूर", "united arab emirates": "संयुक्त अरब अमिराती", "uae": "संयुक्त अरब अमिराती",
    "france": "फ्रान्स", "netherlands": "नेदरलँड्स", "ireland": "आयर्लंड", "switzerland": "स्वित्झर्लंड",
    "south africa": "दक्षिण आफ्रिका", "mauritius": "मॉरिशस", "nepal": "नेपाळ", "qatar": "कतार",
    "kuwait": "कुवेत", "bahrain": "बहारीन", "saudi arabia": "सौदी अरेबिया", "japan": "जपान",
    "thailand": "थायलंड", "tanzania": "टांझानिया", "suriname": "सुरिनाम",
    "trinidad and tobago": "त्रिनिदाद आणि टोबॅगो",
}
# Seas and oceans, without the word "sea" / "ocean"
_SEAS = {
    "arabian": "अरबी", "indian": "हिंदी", "pacific": "प्रशांत", "atlantic": "अटलांटिक",
    "red": "तांबड्या", "arctic": "आर्क्टिक", "southern": "दक्षिण", "caribbean": "कॅरिबियन",
}
_CITIES = {
    "thane": "ठाणे", "navi mumbai": "नवी मुंबई", "kolhapur": "कोल्हापूर", "solapur": "सोलापूर",
    "satara": "सातारा", "sangli": "सांगली", "nanded": "नांदेड", "ratnagiri": "रत्नागिरी",
    "pandharpur": "पंढरपूर", "shirdi": "शिर्डी", "aurangabad": "औरंगाबाद", "indore": "इंदूर",
    "bangalore": "बंगळुरू", "bengaluru": "बंगळुरू", "vadodara": "वडोदरा", "dubai": "दुबई",
    "abu dhabi": "अबू धाबी", "kathmandu": "काठमांडू", "london": "लंडन", "leicester": "लेस्टर",
    "birmingham": "बर्मिंगहॅम", "new jersey": "न्यू जर्सी", "edison": "एडिसन", "chicago": "शिकागो",
    "houston": "ह्यूस्टन", "dallas": "डॅलस", "atlanta": "अटलांटा", "boston": "बॉस्टन",
    "seattle": "सिएटल", "san francisco": "सॅन फ्रान्सिस्को", "los angeles": "लॉस एंजेलिस",
    "toronto": "टोरांटो", "sydney": "सिडनी", "melbourne": "मेलबर्न", "auckland": "ऑकलंड",
    "frankfurt": "फ्रँकफर्ट", "rajkot": "राजकोट", "gandhinagar": "गांधीनगर", "bhavnagar": "भावनगर",
    "jamnagar": "जामनगर", "junagadh": "जुनागड", "somnath": "सोमनाथ", "mysore": "म्हैसूर",
    "mangalore": "मंगळूर", "goa": "गोवा", "panaji": "पणजी", "jalgaon": "जळगाव", "amravati": "अमरावती",
    "latur": "लातूर", "ahmednagar": "अहमदनगर", "dhule": "धुळे", "beed": "बीड", "kalyan": "कल्याण",
    "dombivli": "डोंबिवली", "vasai": "वसई", "panvel": "पनवेल", "lonavala": "लोणावळा",
    "mahabaleshwar": "महाबळेश्वर", "alibag": "अलिबाग", "jalna": "जालना", "gwalior": "ग्वाल्हेर",
    "bhopal": "भोपाळ", "kochi": "कोची",
}
# Rivers and mountains, without the word "river" / "mountain"
_FEATURES = {
    "sabarmati": "साबरमती", "sahyadri": "सह्याद्री", "girnar": "गिरनार", "hudson": "हडसन",
    "rocky mountains": "रॉकी",
}
_place_words = None


def _places():
    """The spelling the builder makes of each place above -> the Marathi word."""
    global _place_words
    if _place_words is None:
        words = {}
        try:
            from app.services import sankalpa_text as st
            from app.services import sankalpa_translate as tr

            for table, sources in (
                (_COUNTRIES, (getattr(tr, "_COUNTRY_DEV", {}).get, lambda s: st.latin_to_script(s, st.DEV))),
                (_SEAS, (getattr(tr, "_SEA_DEV", {}).get,)),
                (_CITIES, (lambda s: st.city_word(s, st.DEV), lambda s: st.latin_to_script(s, st.DEV))),
                (_FEATURES, (lambda s: st._feature_name(s, st.DEV),)),
            ):
                for latin, word in table.items():
                    for source in sources:
                        dev = source(latin)
                        if dev and not st._has_latin(dev):
                            words.setdefault(tr.natural_devanagari(dev), word)
        except Exception:
            pass
        _place_words = words
    return _place_words


def fix(s: str) -> str:
    """Devanagari as Hindi writes it -> as Marathi writes it: known places by their Marathi
    names (अमेरिका, ठाणे, अरबी), no nukta (विजयवाड़ा -> विजयवाडा), and the town ending पूर
    (नागपुर -> नागपूर)."""
    s = _places().get(s.strip(), s)
    s = s.replace("ऱ", "ऱ")  # keep ऱ
    s = s.translate({0x958: "क", 0x959: "ख", 0x95A: "ग", 0x95B: "ज", 0x95C: "ड", 0x95D: "ढ", 0x95E: "फ", 0x95F: "य"})
    s = s.replace("़", "")
    return re.sub(r"पुर(?=$|[\s,.।-])", "पूर", s)
