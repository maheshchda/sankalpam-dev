"""The sankalpam in Gujarati, with the month and tithi names of Gujarati panchangs (amanta).
Draft: to be checked by someone who knows the language (RULEBOOK section 5)."""

LINES = {
    "list_and": " અને ",
    "invocation": "ૐ શ્રી મહાગણપતિને નમસ્કાર.",
    "invocation_lakshmi": "ૐ શ્રી મહાલક્ષ્મીને નમસ્કાર.",
    "opening": "મારાં સર્વ પાપોના નાશ માટે અને શ્રી પરમેશ્વરની પ્રસન્નતા માટે,",
    "muhurta": "આ શુભ અને મંગળમય મુહૂર્તમાં,",
    "vishnu": "ભગવાન મહાવિષ્ણુની આજ્ઞાથી ચાલતા આ જગતમાં,",
    "brahma": "આજે, બ્રહ્માજીના આયુષ્યના બીજા પરાર્ધમાં,",
    "kalpa": "શ્વેતવરાહ કલ્પમાં,",
    "manvantara": "વૈવસ્વત મન્વંતરમાં,",
    "kaliyuga": "અઠ્ઠાવીસમા કલિયુગના પ્રથમ ચરણમાં,",
    "bharat": "જંબુદ્વીપના ભારતવર્ષના ભરતખંડમાં, મેરુ પર્વતની દક્ષિણે,",
    "country": "{country} દેશમાં,",
    "city": "{city} શહેરમાં,",
    "river": "{name} નદીના કિનારે,",
    "sea": "{name} સમુદ્રના કિનારે,",
    "ocean": "{name} મહાસાગરના કિનારે,",
    "mountain": "{name} પર્વતની નજીક,",
    "calendar": "હાલ પ્રચલિત ચાંદ્ર પંચાંગ મુજબ,",
    "samvatsara": "શ્રી {samvatsara} નામના સંવત્સરમાં,",
    "ayana_ritu": "{ayana}માં, {ritu} ઋતુમાં,",
    "masa_paksha": "{masa} માસના {paksha} પક્ષમાં,",
    # Gujarati joins the ending to the word: ગુરુવાર + ે = ગુરુવારે
    "tithi_vara": "{tithi} તિથિએ, {vara}ે,",
    "nakshatra_yoga_karana": "{nakshatra} નક્ષત્ર, {yoga} યોગ અને {karana} કરણમાં,",
    "nakshatra_yoga": "{nakshatra} નક્ષત્ર અને {yoga} યોગમાં,",
    "good_day": "આવા શુભ ગુણોથી યુક્ત આ પવિત્ર દિવસે,",
    "karta": "હું, {gotra} ગોત્રનો {name},",
    "karta_f": "હું, {gotra} ગોત્રની {name},",
    "karta_no_gotra": "હું, {name},",
    "birth_both": "જેનો જન્મ {nakshatra} નક્ષત્ર અને {rashi} રાશિમાં થયો છે,",
    "birth_nakshatra": "જેનો જન્મ {nakshatra} નક્ષત્રમાં થયો છે,",
    "birth_rashi": "જેનો જન્મ {rashi} રાશિમાં થયો છે,",
    "with_wife": "મારી ધર્મપત્ની {name} સાથે,",
    "with_husband": "મારા પતિ {name} સાથે,",
    "with_others": "{names} સહિત,",
    "family": "મારા સમગ્ર પરિવાર સાથે,",
    "intent_general": "કુશળતા, સ્થિરતા, ધૈર્ય, વિજય, નિર્ભયતા, દીર્ઘાયુ, ઉત્તમ આરોગ્ય અને સમૃદ્ધિની વૃદ્ધિ માટે,",
    "intent_health": "દીર્ઘાયુ, ઉત્તમ આરોગ્ય અને સમૃદ્ધિની વૃદ્ધિ માટે,",
    "intent_wealth": "ધન, ધાન્ય અને સમૃદ્ધિની વૃદ્ધિ માટે,",
    "intent_papam": "સર્વ પાપોમાંથી મુક્તિ માટે,",
    "intent_business": "વેપાર-ધંધાની પ્રગતિ માટે,",
    "purusharthas": "અને ધર્મ, અર્થ, કામ અને મોક્ષ, આ ચારેય પુરુષાર્થોની સિદ્ધિ માટે,",
    "to_please": "{deity}ની પ્રસન્નતા માટે,",
    "close_pooja": "યથાશક્તિ ધ્યાન, આવાહન વગેરે સોળ ઉપચારોથી પૂજા કરવાનો સંકલ્પ કરું છું.",
    "close_tarpan": "પિતૃઓને તર્પણ અર્પણ કરવાનો સંકલ્પ કરું છું.",
    "close_homa": "યથાશક્તિ હવન કરવાનો સંકલ્પ કરું છું.",
}

# The Gujarati month names (ભાદરવા: the form used before "માસ")
MASA = ["ચૈત્ર", "વૈશાખ", "જેઠ", "અષાઢ", "શ્રાવણ", "ભાદરવા", "આસો", "કારતક", "માગશર", "પોષ", "મહા", "ફાગણ"]
ADHIKA = "અધિક {masa}"
NIJA = "નિજ {masa}"
TITHI = [
    "એકમ", "બીજ", "ત્રીજ", "ચોથ", "પાંચમ", "છઠ", "સાતમ", "આઠમ",
    "નોમ", "દશમ", "અગિયારસ", "બારસ", "તેરસ", "ચૌદસ", "પૂનમ", "અમાસ",
]
VARA = ["રવિવાર", "સોમવાર", "મંગળવાર", "બુધવાર", "ગુરુવાર", "શુક્રવાર", "શનિવાર"]
NAKSHATRA = [
    "અશ્વિની", "ભરણી", "કૃત્તિકા", "રોહિણી", "મૃગશીર્ષ", "આર્દ્રા", "પુનર્વસુ", "પુષ્ય", "આશ્લેષા",
    "મઘા", "પૂર્વા ફાલ્ગુની", "ઉત્તરા ફાલ્ગુની", "હસ્ત", "ચિત્રા", "સ્વાતિ", "વિશાખા", "અનુરાધા",
    "જ્યેષ્ઠા", "મૂળ", "પૂર્વાષાઢા", "ઉત્તરાષાઢા", "શ્રવણ", "ધનિષ્ઠા", "શતભિષા",
    "પૂર્વા ભાદ્રપદ", "ઉત્તરા ભાદ્રપદ", "રેવતી",
]
RASHI = ["મેષ", "વૃષભ", "મિથુન", "કર્ક", "સિંહ", "કન્યા", "તુલા", "વૃશ્ચિક", "ધન", "મકર", "કુંભ", "મીન"]
RITU = ["વસંત", "ગ્રીષ્મ", "વર્ષા", "શરદ", "હેમંત", "શિશિર"]
AYANA = {"Uttarayana": "ઉત્તરાયણ", "Dakshinayana": "દક્ષિણાયન"}
PAKSHA = {"Shukla": "શુક્લ", "Krishna": "કૃષ્ણ"}
DEITY = {
    "lakshmi_kubera": "શ્રી લક્ષ્મી-કુબેર",
    "mrityunjaya": "ભગવાન મૃત્યુંજય",
    "satyanarayana": "ભગવાન સત્યનારાયણ",
    "ganapati": "શ્રી મહાગણપતિ",
    "lakshmi": "શ્રી મહાલક્ષ્મી માતાજી",
    "shiva": "ભગવાન સાંબ સદાશિવ",
    "kali": "શ્રી કાલિકા માતાજી",
    "durga": "શ્રી દુર્ગા માતાજી",
    "saraswati": "શ્રી સરસ્વતી માતાજી",
    "hanuman": "શ્રી હનુમાનજી",
    "navagraha": "નવગ્રહ દેવતાઓ",
    "ayur_devata": "આયુર્દેવતા",
    "vastu_purusha": "વાસ્તુ પુરુષ",
    "vishnu": "ભગવાન મહાવિષ્ણુ",
}

# Places typed in English that come out wrong letter by letter or in the Hindi spelling:
# English name -> Gujarati
_COUNTRIES = {
    "united states": "અમેરિકા", "united states of america": "અમેરિકા", "usa": "અમેરિકા", "us": "અમેરિકા",
    "america": "અમેરિકા", "united kingdom": "બ્રિટન", "uk": "બ્રિટન", "great britain": "બ્રિટન",
    "england": "ઇંગ્લેન્ડ", "canada": "કેનેડા", "australia": "ઑસ્ટ્રેલિયા", "new zealand": "ન્યૂઝીલેન્ડ",
    "singapore": "સિંગાપોર", "united arab emirates": "સંયુક્ત આરબ અમીરાત", "uae": "સંયુક્ત આરબ અમીરાત",
    "france": "ફ્રાન્સ", "netherlands": "નેધરલેન્ડ્સ", "ireland": "આયર્લેન્ડ", "italy": "ઇટાલી",
    "switzerland": "સ્વિટ્ઝર્લેન્ડ", "south africa": "દક્ષિણ આફ્રિકા", "mauritius": "મોરેશિયસ",
    "nepal": "નેપાળ", "qatar": "કતાર", "bahrain": "બહેરીન", "saudi arabia": "સાઉદી અરેબિયા",
    "thailand": "થાઇલેન્ડ", "indonesia": "ઇન્ડોનેશિયા", "tanzania": "ટાન્ઝાનિયા", "uganda": "યુગાન્ડા",
    "suriname": "સુરીનામ", "trinidad and tobago": "ત્રિનિદાદ અને ટોબેગો",
}
# Seas and oceans, without the word "sea" / "ocean"
_SEAS = {
    "arabian": "અરબી", "indian": "હિંદ", "pacific": "પ્રશાંત", "atlantic": "એટલાન્ટિક",
    "red": "રાતા", "southern": "દક્ષિણ", "caribbean": "કેરેબિયન",
}
_CITIES = {
    "ahmedabad": "અમદાવાદ", "vadodara": "વડોદરા", "baroda": "વડોદરા", "rajkot": "રાજકોટ",
    "gandhinagar": "ગાંધીનગર", "bhavnagar": "ભાવનગર", "jamnagar": "જામનગર", "junagadh": "જૂનાગઢ",
    "somnath": "સોમનાથ", "nadiad": "નડિયાદ", "navsari": "નવસારી", "valsad": "વલસાડ",
    "mehsana": "મહેસાણા", "porbandar": "પોરબંદર", "delhi": "દિલ્હી", "new delhi": "નવી દિલ્હી",
    "indore": "ઇન્દોર", "dubai": "દુબઈ", "abu dhabi": "અબુ ધાબી", "kathmandu": "કાઠમંડુ",
    "london": "લંડન", "leicester": "લેસ્ટર", "birmingham": "બર્મિંગહામ", "new york": "ન્યૂયોર્ક",
    "new jersey": "ન્યૂ જર્સી", "edison": "એડિસન", "chicago": "શિકાગો", "houston": "હ્યુસ્ટન",
    "dallas": "ડલાસ", "atlanta": "એટલાન્ટા", "boston": "બોસ્ટન", "seattle": "સિએટલ",
    "san francisco": "સાન ફ્રાન્સિસ્કો", "los angeles": "લોસ એન્જલસ", "toronto": "ટોરોન્ટો",
    "sydney": "સિડની", "melbourne": "મેલબોર્ન", "auckland": "ઑકલેન્ડ", "frankfurt": "ફ્રેન્કફર્ટ",
    "palanpur": "પાલનપુર", "patan": "પાટણ", "morbi": "મોરબી", "amreli": "અમરેલી", "ambaji": "અંબાજી",
    "vapi": "વાપી", "godhra": "ગોધરા", "veraval": "વેરાવળ", "ankleshwar": "અંકલેશ્વર",
    "surendranagar": "સુરેન્દ્રનગર", "himmatnagar": "હિંમતનગર", "kutch": "કચ્છ", "gondal": "ગોંડલ",
    "thane": "થાણે", "navi mumbai": "નવી મુંબઈ", "kolhapur": "કોલ્હાપુર", "solapur": "સોલાપુર",
    "satara": "સાતારા", "sangli": "સાંગલી", "nanded": "નાંદેડ", "ratnagiri": "રત્નાગિરિ",
    "pandharpur": "પંઢરપુર", "shirdi": "શિરડી", "aurangabad": "ઔરંગાબાદ", "mysore": "મૈસૂર",
    "mangalore": "મેંગલોર", "goa": "ગોવા", "panaji": "પણજી", "jalgaon": "જલગાંવ", "amravati": "અમરાવતી",
    "latur": "લાતુર", "ahmednagar": "અહમદનગર", "kalyan": "કલ્યાણ", "vasai": "વસઈ",
    "lonavala": "લોનાવલા", "mahabaleshwar": "મહાબળેશ્વર", "gwalior": "ગ્વાલિયર", "kochi": "કોચી",
}
# Rivers and mountains, without the word "river" / "mountain"
_FEATURES = {
    "sabarmati": "સાબરમતી", "sahyadri": "સહ્યાદ્રિ", "girnar": "ગિરનાર", "hudson": "હડસન",
    "rocky mountains": "રૉકી",
}
_place_words = None


def _places():
    """The spelling the builder makes of each place above -> the Gujarati word."""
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
                            # as the builder writes it in Gujarati (न्यूयॉर्क -> ન્યૂયાર્ક)
                            dev = tr.natural_devanagari(dev).replace("ॉ", "ा").replace("ऑ", "आ")
                            words.setdefault(st.to_script(dev, "gu"), word)
        except Exception:
            pass
        _place_words = words
    return _place_words


# Devanagari letters the transliteration leaves as they are -> Gujarati (ન્યૂયॉર્ક -> ન્યૂયૉર્ક)
_LEFT_IN_DEVANAGARI = {0x911: "ઑ", 0x949: "ૉ", 0x90D: "ઍ", 0x945: "ૅ"}


def fix(s: str) -> str:
    """Gujarati written from Devanagari -> the way Gujarati is written: known places by their
    Gujarati names (અમેરિકા, અમદાવાદ, અરબી), no Devanagari letters left over, no nukta
    (વાડ઼ા -> વાડા)."""
    s = _places().get(s.strip(), s)
    return s.translate(_LEFT_IN_DEVANAGARI).replace("઼", "")
