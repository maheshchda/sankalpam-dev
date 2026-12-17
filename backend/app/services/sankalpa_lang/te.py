"""The sankalpam in Telugu, with the Telugu tithi, star and rashi names as Telugu calendars print them.
Draft: to be checked by someone who knows the language (RULEBOOK section 5).

Yoga, karana and samvatsara come from the Telugu tables in sankalpa_text (TE), which are already
the Telugu forms. Telugu verbs are not gendered, so no line needs a _f form."""

LINES = {
    "list_and": " మరియు ",
    "invocation": "ఓం. శ్రీ మహాగణపతికి నమస్కారం.",
    "invocation_lakshmi": "ఓం. శ్రీ మహాలక్ష్మికి నమస్కారం.",
    "opening": "నా సమస్త పాపాల నాశనం కొరకు, శ్రీ పరమేశ్వరుని ప్రీతి కొరకు,",
    "muhurta": "ఈ శుభమైన, మంగళకరమైన ముహూర్తంలో,",
    "vishnu": "శ్రీ మహావిష్ణువు ఆజ్ఞతో నడుస్తున్న ఈ జగత్తులో,",
    "brahma": "ఈ రోజు, బ్రహ్మదేవుని ఆయుష్షులోని రెండవ పరార్ధంలో,",
    "kalpa": "శ్వేతవరాహ కల్పంలో,",
    "manvantara": "వైవస్వత మన్వంతరంలో,",
    "kaliyuga": "ఇరవై ఎనిమిదవ కలియుగంలోని ప్రథమ పాదంలో,",
    "bharat": "జంబూద్వీపంలోని భరతవర్షంలో, భరతఖండంలో, మేరు పర్వతానికి దక్షిణ దిశలో,",
    "country": "{country} దేశంలో,",
    "city": "{city} నగరంలో,",
    "river": "{name} నదీ తీరంలో,",
    "sea": "{name} సముద్ర తీరంలో,",
    "ocean": "{name} మహాసముద్ర తీరంలో,",
    "mountain": "{name} పర్వత సమీపంలో,",
    "calendar": "ప్రస్తుత చాంద్రమాన పంచాంగం ప్రకారం,",
    "samvatsara": "శ్రీ {samvatsara} నామ సంవత్సరంలో,",
    "ayana_ritu": "{ayana}లో, {ritu}లో,",
    "masa_paksha": "{masa} మాసంలో, {paksha} పక్షంలో,",
    "tithi_vara": "{tithi} తిథి, {vara} నాడు,",
    "nakshatra_yoga_karana": "{nakshatra} నక్షత్రంలో, {yoga} యోగంలో, {karana} కరణంలో,",
    "nakshatra_yoga": "{nakshatra} నక్షత్రంలో, {yoga} యోగంలో,",
    "good_day": "ఇటువంటి శుభ గుణాలు గల ఈ పవిత్ర దినాన,",
    "karta": "{gotra} గోత్రానికి చెందిన {name} అనే నేను,",
    "karta_no_gotra": "{name} అనే నేను,",
    "birth_both": "జన్మ నక్షత్రం {nakshatra}, జన్మ రాశి {rashi},",
    "birth_nakshatra": "జన్మ నక్షత్రం {nakshatra},",
    "birth_rashi": "జన్మ రాశి {rashi},",
    "with_wife": "నా ధర్మపత్ని {name} సమేతంగా,",
    "with_husband": "నా భర్త {name} సమేతంగా,",
    "with_others": "{names} సహితంగా,",
    "family": "నా కుటుంబ సభ్యులందరితో కలిసి,",
    "intent_general": "క్షేమం, స్థైర్యం, ధైర్యం, విజయం, అభయం, దీర్ఘాయుష్షు, ఆరోగ్యం, ఐశ్వర్యాభివృద్ధి కొరకు,",
    "intent_health": "దీర్ఘాయుష్షు, సంపూర్ణ ఆరోగ్యం, ఐశ్వర్యాభివృద్ధి కొరకు,",
    "intent_wealth": "ధనధాన్యాల, ఐశ్వర్యాల అభివృద్ధి కొరకు,",
    "intent_papam": "సకల పాపాల నుండి విముక్తి కొరకు,",
    "intent_business": "వ్యాపారాభివృద్ధి కొరకు,",
    "purusharthas": "ధర్మ, అర్థ, కామ, మోక్షాలనే నాలుగు పురుషార్థాల సిద్ధి కొరకు,",
    "to_please": "{deity} ప్రీతి కొరకు,",
    "close_pooja": "యథాశక్తి ధ్యానం, ఆవాహనం మొదలైన షోడశోపచారాలతో పూజ చేయడానికి సంకల్పిస్తున్నాను.",
    "close_tarpan": "పితృదేవతలకు తర్పణం సమర్పించడానికి సంకల్పిస్తున్నాను.",
    "close_homa": "యథాశక్తి హోమం చేయడానికి సంకల్పిస్తున్నాను.",
}

# Stems for "<masa> మాసంలో" (Telugu lunar months)
MASA = [
    "చైత్ర", "వైశాఖ", "జ్యేష్ఠ", "ఆషాఢ", "శ్రావణ", "భాద్రపద",
    "ఆశ్వయుజ", "కార్తీక", "మార్గశిర", "పుష్య", "మాఘ", "ఫాల్గుణ",
]
ADHIKA = "అధిక {masa}"
NIJA = "నిజ {masa}"
# The tithi names on Telugu calendars (పాడ్యమి, విదియ, తదియ, చవితి ... పౌర్ణమి, అమావాస్య)
TITHI = [
    "పాడ్యమి", "విదియ", "తదియ", "చవితి", "పంచమి", "షష్ఠి", "సప్తమి", "అష్టమి",
    "నవమి", "దశమి", "ఏకాదశి", "ద్వాదశి", "త్రయోదశి", "చతుర్దశి", "పౌర్ణమి", "అమావాస్య",
]
VARA = ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"]
# The star names Telugu calendars use (ఆరుద్ర, పుష్యమి, మఖ, పుబ్బ, ఉత్తర, చిత్త ...)
NAKSHATRA = [
    "అశ్విని", "భరణి", "కృత్తిక", "రోహిణి", "మృగశిర", "ఆరుద్ర", "పునర్వసు", "పుష్యమి", "ఆశ్లేష",
    "మఖ", "పుబ్బ", "ఉత్తర", "హస్త", "చిత్త", "స్వాతి", "విశాఖ", "అనూరాధ",
    "జ్యేష్ఠ", "మూల", "పూర్వాషాఢ", "ఉత్తరాషాఢ", "శ్రవణ", "ధనిష్ఠ", "శతభిష",
    "పూర్వాభాద్ర", "ఉత్తరాభాద్ర", "రేవతి",
]
# Nominative, for "జన్మ రాశి <rashi>"
RASHI = ["మేషం", "వృషభం", "మిథునం", "కర్కాటకం", "సింహం", "కన్య", "తుల", "వృశ్చికం", "ధనుస్సు", "మకరం", "కుంభం", "మీనం"]
# Whole words for "<ritu>లో": శరత్ + ఋతువు is written శరదృతువు
RITU = ["వసంత ఋతువు", "గ్రీష్మ ఋతువు", "వర్ష ఋతువు", "శరదృతువు", "హేమంత ఋతువు", "శిశిర ఋతువు"]
AYANA = {"Uttarayana": "ఉత్తరాయణం", "Dakshinayana": "దక్షిణాయనం"}
PAKSHA = {"Shukla": "శుక్ల", "Krishna": "కృష్ణ"}
# The form before "ప్రీతి కొరకు" (for the pleasure of ...)
DEITY = {
    "lakshmi_kubera": "శ్రీ లక్ష్మీ కుబేరుల",
    "mrityunjaya": "శ్రీ మృత్యుంజయ స్వామి",
    "satyanarayana": "శ్రీ సత్యనారాయణ స్వామి",
    "ganapati": "శ్రీ మహాగణపతి",
    "lakshmi": "శ్రీ మహాలక్ష్మి అమ్మవారి",
    "shiva": "శ్రీ సాంబసదాశివుని",
    "kali": "శ్రీ కాళికా అమ్మవారి",
    "durga": "శ్రీ దుర్గా అమ్మవారి",
    "saraswati": "శ్రీ సరస్వతీ దేవి",
    "hanuman": "శ్రీ ఆంజనేయ స్వామి",
    "navagraha": "శ్రీ నవగ్రహ దేవతల",
    "ayur_devata": "శ్రీ ఆయుర్దేవత",
    "vastu_purusha": "శ్రీ వాస్తు పురుషుని",
    "vishnu": "శ్రీ మహావిష్ణువు",
}

# Countries and seas from the builder's Hindi (Devanagari) tables, as Telugu writes them. Only the
# whole word is looked up, so a person's name is never changed. (City, river and sea names reach
# Telugu by their own route, without this.)
# Cities typed in English (lower case) -> the way Telugu writes them; the builder looks here first
CITY = {
    "hyderabad": "హైదరాబాద్", "secunderabad": "సికింద్రాబాద్", "vijayawada": "విజయవాడ",
    "visakhapatnam": "విశాఖపట్నం", "vizag": "విశాఖపట్నం", "guntur": "గుంటూరు", "tirupati": "తిరుపతి",
    "warangal": "వరంగల్", "nellore": "నెల్లూరు", "kakinada": "కాకినాడ", "rajahmundry": "రాజమండ్రి",
    "rajamahendravaram": "రాజమహేంద్రవరం", "kurnool": "కర్నూలు", "kadapa": "కడప", "anantapur": "అనంతపురం",
    "ongole": "ఒంగోలు", "eluru": "ఏలూరు", "khammam": "ఖమ్మం", "karimnagar": "కరీంనగర్",
    "nizamabad": "నిజామాబాద్", "srikakulam": "శ్రీకాకుళం", "vizianagaram": "విజయనగరం",
    "machilipatnam": "మచిలీపట్నం", "bhimavaram": "భీమవరం", "tenali": "తెనాలి", "chittoor": "చిత్తూరు",
    "srisailam": "శ్రీశైలం", "bhadrachalam": "భద్రాచలం", "amaravati": "అమరావతి", "puttaparthi": "పుట్టపర్తి",
    "haridwar": "హరిద్వార్", "rishikesh": "రిషికేశ్", "varanasi": "వారణాసి", "kashi": "కాశీ",
    "prayagraj": "ప్రయాగరాజ్", "allahabad": "ప్రయాగరాజ్", "ayodhya": "అయోధ్య", "mathura": "మథుర",
    "vrindavan": "బృందావనం", "delhi": "ఢిల్లీ", "new delhi": "న్యూ ఢిల్లీ", "mumbai": "ముంబై",
    "pune": "పుణె", "chennai": "చెన్నై", "bengaluru": "బెంగళూరు", "bangalore": "బెంగళూరు",
    "mysuru": "మైసూరు", "mysore": "మైసూరు", "kolkata": "కోల్‌కతా", "ahmedabad": "అహ్మదాబాద్",
    "jaipur": "జైపూర్", "lucknow": "లక్నో", "nagpur": "నాగపూర్", "madurai": "మదురై",
    "coimbatore": "కోయంబత్తూరు", "kochi": "కొచ్చి", "thiruvananthapuram": "తిరువనంతపురం",
    "bhubaneswar": "భువనేశ్వర్", "puri": "పూరీ", "ujjain": "ఉజ్జయిని", "nashik": "నాసిక్", "shirdi": "షిర్డీ",
    "dwarka": "ద్వారక", "somnath": "సోమనాథ్", "badrinath": "బదరీనాథ్", "kedarnath": "కేదారనాథ్",
    "rameswaram": "రామేశ్వరం", "kanchipuram": "కాంచీపురం", "sabarimala": "శబరిమల", "goa": "గోవా",
    "london": "లండన్", "new york": "న్యూయార్క్", "new jersey": "న్యూజెర్సీ", "houston": "హ్యూస్టన్",
    "dallas": "డల్లాస్", "chicago": "షికాగో", "atlanta": "అట్లాంటా", "san francisco": "శాన్ ఫ్రాన్సిస్కో",
    "san jose": "శాన్ హోసే", "seattle": "సియాటిల్", "boston": "బోస్టన్", "los angeles": "లాస్ ఏంజెల్స్",
    "washington": "వాషింగ్టన్", "phoenix": "ఫీనిక్స్", "detroit": "డెట్రాయిట్", "charlotte": "షార్లెట్",
    "austin": "ఆస్టిన్", "toronto": "టొరంటో", "sydney": "సిడ్నీ", "melbourne": "మెల్బోర్న్",
    "auckland": "ఆక్లాండ్", "singapore": "సింగపూర్", "dubai": "దుబాయ్", "kuala lumpur": "కౌలాలంపూర్",
}

# Words of a person's name (lower case) that letter-by-letter Telugu gets wrong
NAME_WORDS = {
    "hegde": "హెగ్డే", "shetty": "శెట్టి", "patil": "పాటిల్", "gowda": "గౌడ", "iyer": "అయ్యర్",
    "iyengar": "అయ్యంగార్", "chowdary": "చౌదరి", "choudhary": "చౌదరి", "gupta": "గుప్తా",
    "murthy": "మూర్తి", "murty": "మూర్తి", "neha": "నేహా", "bhat": "భట్", "joshi": "జోషి",
}

_TE_WHOLE = {
    "అమేరికా": "అమెరికా", "బ్రిటేన": "బ్రిటన్", "ఇంగ్లైండ": "ఇంగ్లాండ్", "కనాడా": "కెనడా",
    "న్యూజీలైండ": "న్యూజిలాండ్", "సింగాపుర": "సింగపూర్", "మలేశియా": "మలేషియా",
    "సంయుక్త అరబ అమీరాత": "యునైటెడ్ అరబ్ ఎమిరేట్స్", "ఫ్రాంస": "ఫ్రాన్స్", "నీదరలైండ": "నెదర్లాండ్స్",
    "ఆయరలైండ": "ఐర్లాండ్", "స్విట్జరలైండ": "స్విట్జర్లాండ్", "దక్షిణ అఫ్రీకా": "దక్షిణాఫ్రికా",
    "మారీశస": "మారిషస్", "నేపాల": "నేపాల్", "శ్రీలంకా": "శ్రీలంక", "బాంగ్లాదేశ": "బంగ్లాదేశ్",
    "కతర": "ఖతార్", "కువైత": "కువైట్", "ఓమాన": "ఒమన్", "బహరీన": "బహ్రెయిన్", "సఊదీ అరబ": "సౌదీ అరేబియా",
    "జాపాన": "జపాన్", "థాఈలైండ": "థాయిలాండ్", "ఇండోనేశియా": "ఇండోనేషియా", "కేన్యా": "కెన్యా",
    "తంజానియా": "టాంజానియా", "యుగాండా": "ఉగాండా", "సూరీనామ": "సురినామ్",
    "త్రినిదాద-టోబైగో": "ట్రినిడాడ్ అండ్ టొబాగో",
    # Seas and oceans (if they ever come this way)
    "అరబ": "అరేబియా", "హింద": "హిందూ", "ప్రశాంత": "పసిఫిక్", "అటలాంటిక": "అట్లాంటిక్", "భూమధ్య": "మధ్యధరా",
    "కైరిబియన": "కరేబియన్", "లాల": "ఎర్ర", "అండమాన": "అండమాన్", "ఆర్కటిక": "ఆర్కిటిక్", "దక్షిణీ": "దక్షిణ",
}


def fix(s: str) -> str:
    """A country or sea written letter by letter from its Hindi spelling -> the Telugu name."""
    return _TE_WHOLE.get(s, s)
