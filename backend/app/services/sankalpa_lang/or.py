"""The sankalpam in Odia (modern written Odia), with the Odia month, tithi, nakshatra and rashi
names. Draft: to be checked by someone who knows the language (RULEBOOK section 5)."""
import re

LINES = {
    "list_and": " ଓ ",
    "invocation": "ଓଁ, ଶ୍ରୀ ମହାଗଣପତିଙ୍କୁ ପ୍ରଣାମ।",
    "invocation_lakshmi": "ଓଁ, ଶ୍ରୀ ମହାଲକ୍ଷ୍ମୀଙ୍କୁ ପ୍ରଣାମ।",
    "opening": "ମୋର ସମସ୍ତ ପାପ ନାଶ ପାଇଁ ଏବଂ ଶ୍ରୀ ପରମେଶ୍ୱରଙ୍କ ପ୍ରୀତି ପାଇଁ,",
    "muhurta": "ଏହି ଶୁଭ ଓ ମଙ୍ଗଳମୟ ମୁହୂର୍ତ୍ତରେ,",
    "vishnu": "ଭଗବାନ ମହାବିଷ୍ଣୁଙ୍କ ଆଜ୍ଞାରେ ଚାଲୁଥିବା ଏହି ସଂସାରରେ,",
    "brahma": "ଆଜି, ବ୍ରହ୍ମାଙ୍କ ଆୟୁର ଦ୍ୱିତୀୟ ପରାର୍ଦ୍ଧରେ,",
    "kalpa": "ଶ୍ୱେତବରାହ କଳ୍ପରେ,",
    "manvantara": "ବୈବସ୍ୱତ ମନ୍ୱନ୍ତରରେ,",
    "kaliyuga": "ଅଠାଇଶତମ କଳିଯୁଗର ପ୍ରଥମ ଚରଣରେ,",
    "bharat": "ଜମ୍ବୁଦ୍ୱୀପର ଭାରତବର୍ଷର ଭରତଖଣ୍ଡରେ, ମେରୁ ପର୍ବତର ଦକ୍ଷିଣ ଭାଗରେ,",
    "country": "{country} ଦେଶରେ,",
    "city": "{city} ସହରରେ,",
    "river": "{name} ନଦୀ ତୀରରେ,",
    "sea": "{name} ସାଗର ତୀରରେ,",
    "ocean": "{name} ମହାସାଗର ତୀରରେ,",
    "mountain": "{name} ପର୍ବତ ନିକଟରେ,",
    "calendar": "ଆଜିର ଚାନ୍ଦ୍ର ପାଞ୍ଜି ଅନୁସାରେ,",
    "samvatsara": "ଶ୍ରୀ {samvatsara} ନାମକ ସମ୍ବତ୍ସରରେ,",
    # Odia endings (ରେ, ର, ଙ୍କ) join every word the same way, so the tables keep the plain names
    "ayana_ritu": "{ayana}ରେ, {ritu} ଋତୁରେ,",
    "masa_paksha": "{masa} ମାସର {paksha} ପକ୍ଷରେ,",
    "tithi_vara": "{tithi} ତିଥିରେ, {vara} ଦିନ,",
    "nakshatra_yoga_karana": "{nakshatra} ନକ୍ଷତ୍ର, {yoga} ଯୋଗ ଓ {karana} କରଣରେ,",
    "nakshatra_yoga": "{nakshatra} ନକ୍ଷତ୍ର ଓ {yoga} ଯୋଗରେ,",
    "good_day": "ଏପରି ଶୁଭ ଗୁଣରେ ପରିପୂର୍ଣ୍ଣ ଏହି ପବିତ୍ର ତିଥିରେ,",
    # Odia verbs and "ଗୋତ୍ରର" are the same for a man and a woman: no _f lines
    "karta": "ମୁଁ, {gotra} ଗୋତ୍ରର {name},",
    "karta_no_gotra": "ମୁଁ, {name},",
    "birth_both": "ଯାହାର ଜନ୍ମ {nakshatra} ନକ୍ଷତ୍ର ଓ {rashi} ରାଶିରେ,",
    "birth_nakshatra": "ଯାହାର ଜନ୍ମ {nakshatra} ନକ୍ଷତ୍ରରେ,",
    "birth_rashi": "ଯାହାର ଜନ୍ମ {rashi} ରାଶିରେ,",
    "with_wife": "ମୋର ଧର୍ମପତ୍ନୀ {name}ଙ୍କ ସହିତ,",
    "with_husband": "ମୋର ସ୍ୱାମୀ {name}ଙ୍କ ସହିତ,",
    "with_others": "{names} ସହିତ,",
    "family": "ସପରିବାରେ,",
    "intent_general": "କୁଶଳ, ସ୍ଥିରତା, ଧୈର୍ଯ୍ୟ, ବିଜୟ, ନିର୍ଭୟତା, ଦୀର୍ଘାୟୁ, ସୁସ୍ୱାସ୍ଥ୍ୟ ଓ ସମୃଦ୍ଧି ବୃଦ୍ଧି ପାଇଁ,",
    "intent_health": "ଦୀର୍ଘାୟୁ, ସୁସ୍ୱାସ୍ଥ୍ୟ ଓ ସମୃଦ୍ଧି ବୃଦ୍ଧି ପାଇଁ,",
    "intent_wealth": "ଧନ, ଧାନ୍ୟ ଓ ସମୃଦ୍ଧି ବୃଦ୍ଧି ପାଇଁ,",
    "intent_papam": "ସମସ୍ତ ପାପରୁ ମୁକ୍ତି ପାଇଁ,",
    "intent_business": "ବ୍ୟବସାୟର ଉନ୍ନତି ପାଇଁ,",
    "purusharthas": "ଏବଂ ଧର୍ମ, ଅର୍ଥ, କାମ ଓ ମୋକ୍ଷ, ଏହି ଚାରି ପୁରୁଷାର୍ଥର ସିଦ୍ଧି ପାଇଁ,",
    "to_please": "{deity}ଙ୍କ ପ୍ରସନ୍ନତା ପାଇଁ,",
    "close_pooja": "ଯଥାଶକ୍ତି ଧ୍ୟାନ, ଆବାହନ ଆଦି ଷୋଡ଼ଶ ଉପଚାରରେ ପୂଜା କରିବାକୁ ସଂକଳ୍ପ କରୁଛି।",
    "close_tarpan": "ପିତୃପୁରୁଷଙ୍କ ଉଦ୍ଦେଶ୍ୟରେ ତର୍ପଣ କରିବାକୁ ସଂକଳ୍ପ କରୁଛି।",
    "close_homa": "ଯଥାଶକ୍ତି ହୋମ କରିବାକୁ ସଂକଳ୍ପ କରୁଛି।",
}

MASA = [
    "ଚୈତ୍ର", "ବୈଶାଖ", "ଜ୍ୟେଷ୍ଠ", "ଆଷାଢ଼", "ଶ୍ରାବଣ", "ଭାଦ୍ରବ",
    "ଆଶ୍ୱିନ", "କାର୍ତ୍ତିକ", "ମାର୍ଗଶିର", "ପୌଷ", "ମାଘ", "ଫାଲ୍ଗୁନ",
]
ADHIKA = "ଅଧିକ {masa}"
NIJA = "ନିଜ {masa}"
TITHI = [
    "ପ୍ରତିପଦ", "ଦ୍ୱିତୀୟା", "ତୃତୀୟା", "ଚତୁର୍ଥୀ", "ପଞ୍ଚମୀ", "ଷଷ୍ଠୀ", "ସପ୍ତମୀ", "ଅଷ୍ଟମୀ",
    "ନବମୀ", "ଦଶମୀ", "ଏକାଦଶୀ", "ଦ୍ୱାଦଶୀ", "ତ୍ରୟୋଦଶୀ", "ଚତୁର୍ଦ୍ଦଶୀ", "ପୂର୍ଣ୍ଣିମା", "ଅମାବାସ୍ୟା",
]
VARA = ["ରବିବାର", "ସୋମବାର", "ମଙ୍ଗଳବାର", "ବୁଧବାର", "ଗୁରୁବାର", "ଶୁକ୍ରବାର", "ଶନିବାର"]
NAKSHATRA = [
    "ଅଶ୍ୱିନୀ", "ଭରଣୀ", "କୃତ୍ତିକା", "ରୋହିଣୀ", "ମୃଗଶିରା", "ଆର୍ଦ୍ରା", "ପୁନର୍ବସୁ", "ପୁଷ୍ୟା", "ଅଶ୍ଳେଷା",
    "ମଘା", "ପୂର୍ବଫାଲ୍ଗୁନୀ", "ଉତ୍ତରଫାଲ୍ଗୁନୀ", "ହସ୍ତା", "ଚିତ୍ରା", "ସ୍ୱାତୀ", "ବିଶାଖା", "ଅନୁରାଧା",
    "ଜ୍ୟେଷ୍ଠା", "ମୂଳା", "ପୂର୍ବାଷାଢ଼ା", "ଉତ୍ତରାଷାଢ଼ା", "ଶ୍ରବଣା", "ଧନିଷ୍ଠା", "ଶତଭିଷା",
    "ପୂର୍ବଭାଦ୍ରପଦ", "ଉତ୍ତରଭାଦ୍ରପଦ", "ରେବତୀ",
]
RASHI = ["ମେଷ", "ବୃଷ", "ମିଥୁନ", "କର୍କଟ", "ସିଂହ", "କନ୍ୟା", "ତୁଳା", "ବୃଶ୍ଚିକ", "ଧନୁ", "ମକର", "କୁମ୍ଭ", "ମୀନ"]
# The six Odia seasons (ଷଡ଼ଋତୁ); ଶିଶିର is called ଶୀତ
RITU = ["ବସନ୍ତ", "ଗ୍ରୀଷ୍ମ", "ବର୍ଷା", "ଶରତ", "ହେମନ୍ତ", "ଶୀତ"]
AYANA = {"Uttarayana": "ଉତ୍ତରାୟଣ", "Dakshinayana": "ଦକ୍ଷିଣାୟନ"}
PAKSHA = {"Shukla": "ଶୁକ୍ଳ", "Krishna": "କୃଷ୍ଣ"}
DEITY = {
    "lakshmi_kubera": "ଶ୍ରୀ ଲକ୍ଷ୍ମୀ ଓ କୁବେର",
    "mrityunjaya": "ଭଗବାନ ମୃତ୍ୟୁଞ୍ଜୟ",
    "satyanarayana": "ଭଗବାନ ସତ୍ୟନାରାୟଣ",
    "ganapati": "ଶ୍ରୀ ମହାଗଣପତି",
    "lakshmi": "ମା ମହାଲକ୍ଷ୍ମୀ",
    "shiva": "ଭଗବାନ ସାମ୍ବ ସଦାଶିବ",
    "kali": "ମା କାଳୀ",
    "durga": "ମା ଦୁର୍ଗା",
    "saraswati": "ମା ସରସ୍ୱତୀ",
    "hanuman": "ଶ୍ରୀ ହନୁମାନ",
    "navagraha": "ନବଗ୍ରହ",
    "ayur_devata": "ଆୟୁର୍ଦେବତା",
    "vastu_purusha": "ବାସ୍ତୁପୁରୁଷ",
    "vishnu": "ଭଗବାନ ମହାବିଷ୍ଣୁ",
}

YOGA = [
    "ବିଷ୍କମ୍ଭ", "ପ୍ରୀତି", "ଆୟୁଷ୍ମାନ", "ସୌଭାଗ୍ୟ", "ଶୋଭନ", "ଅତିଗଣ୍ଡ", "ସୁକର୍ମା", "ଧୃତି", "ଶୂଳ", "ଗଣ୍ଡ",
    "ବୃଦ୍ଧି", "ଧ୍ରୁବ", "ବ୍ୟାଘାତ", "ହର୍ଷଣ", "ବଜ୍ର", "ସିଦ୍ଧି", "ବ୍ୟତୀପାତ", "ବରୀୟାନ", "ପରିଘ", "ଶିବ",
    "ସିଦ୍ଧ", "ସାଧ୍ୟ", "ଶୁଭ", "ଶୁକ୍ଳ", "ବ୍ରହ୍ମ", "ଐନ୍ଦ୍ର", "ବୈଧୃତି",
]
# The same order as sankalpa_text._KARANA_EN
KARANA = ["ବବ", "ବାଳବ", "କୌଳବ", "ତୈତିଳ", "ଗର", "ବଣିଜ", "ବିଷ୍ଟି", "ଶକୁନି", "ଚତୁଷ୍ପଦ", "ନାଗ", "କିଂସ୍ତୁଘ୍ନ"]
SAMVATSARA = [
    "ପ୍ରଭବ", "ବିଭବ", "ଶୁକ୍ଳ", "ପ୍ରମୋଦ", "ପ୍ରଜାପତି", "ଅଙ୍ଗିରା", "ଶ୍ରୀମୁଖ", "ଭାବ", "ଯୁବ", "ଧାତା",
    "ଈଶ୍ୱର", "ବହୁଧାନ୍ୟ", "ପ୍ରମାଥୀ", "ବିକ୍ରମ", "ବୃଷ", "ଚିତ୍ରଭାନୁ", "ସୁଭାନୁ", "ତାରଣ", "ପାର୍ଥିବ", "ବ୍ୟୟ",
    "ସର୍ବଜିତ୍", "ସର୍ବଧାରୀ", "ବିରୋଧୀ", "ବିକୃତି", "ଖର", "ନନ୍ଦନ", "ବିଜୟ", "ଜୟ", "ମନ୍ମଥ", "ଦୁର୍ମୁଖ",
    "ହେମଲମ୍ବୀ", "ବିଲମ୍ବୀ", "ବିକାରୀ", "ଶାର୍ବରୀ", "ପ୍ଲବ", "ଶୁଭକୃତ୍", "ଶୋଭକୃତ୍", "କ୍ରୋଧୀ", "ବିଶ୍ୱାବସୁ", "ପରାଭବ",
    "ପ୍ଲବଙ୍ଗ", "କୀଳକ", "ସୌମ୍ୟ", "ସାଧାରଣ", "ବିରୋଧକୃତ୍", "ପରିଧାବୀ", "ପ୍ରମାଦୀ", "ଆନନ୍ଦ", "ରାକ୍ଷସ", "ନଳ",
    "ପିଙ୍ଗଳ", "କାଳଯୁକ୍ତ", "ସିଦ୍ଧାର୍ଥୀ", "ରୌଦ୍ର", "ଦୁର୍ମତି", "ଦୁନ୍ଦୁଭି", "ରୁଧିରୋଦ୍ଗାରୀ", "ରକ୍ତାକ୍ଷୀ", "କ୍ରୋଧନ", "ଅକ୍ଷୟ",
]

# Odia writes ଙ୍ଗ, ଞ୍ଚ as letters (ଗଙ୍ଗା, ପଞ୍ଚମୀ)
ANUSVARA = False

# ---------------------------------------------------------------------------
# Names written from Devanagari (people, gotras, cities, countries, seas)
# ---------------------------------------------------------------------------

# Common names typed in English that letter-by-letter writing gets wrong (vowel length, ଳ, ଢ଼, the
# Odia way of writing a surname), one word each: "Ravi Mohanty" -> ରବି ମହାନ୍ତି
_NAMES = {
    "mohanty": "ମହାନ୍ତି", "mohapatra": "ମହାପାତ୍ର", "mahapatra": "ମହାପାତ୍ର", "mishra": "ମିଶ୍ର",
    "misra": "ମିଶ୍ର", "patnaik": "ପଟ୍ଟନାୟକ", "pattanaik": "ପଟ୍ଟନାୟକ", "panda": "ପଣ୍ଡା", "sahu": "ସାହୁ",
    "sahoo": "ସାହୁ", "nayak": "ନାୟକ", "naik": "ନାୟକ", "behera": "ବେହେରା", "pradhan": "ପ୍ରଧାନ",
    "swain": "ସ୍ୱାଇଁ", "rout": "ରାଉତ", "routray": "ରାଉତରାୟ", "jena": "ଜେନା", "dash": "ଦାଶ", "das": "ଦାସ",
    "tripathy": "ତ୍ରିପାଠୀ", "tripathi": "ତ୍ରିପାଠୀ", "rath": "ରଥ", "senapati": "ସେନାପତି",
    "samal": "ସାମଲ", "biswal": "ବିଶ୍ୱାଳ", "parida": "ପରିଡ଼ା", "sethi": "ସେଠୀ", "acharya": "ଆଚାର୍ଯ୍ୟ",
    "satapathy": "ଶତପଥୀ", "padhi": "ପାଢ଼ୀ", "hota": "ହୋତା", "barik": "ବାରିକ", "majhi": "ମାଝୀ",
    "mallick": "ମଲ୍ଲିକ", "mallik": "ମଲ୍ଲିକ", "nanda": "ନନ୍ଦ", "khuntia": "ଖୁଣ୍ଟିଆ", "lenka": "ଲେଙ୍କା",
    "bhoi": "ଭୋଇ", "praharaj": "ପ୍ରହରାଜ", "harichandan": "ହରିଚନ୍ଦନ", "kar": "କର", "ray": "ରାୟ",
    "roy": "ରାୟ", "giri": "ଗିରି", "sharma": "ଶର୍ମା", "panigrahi": "ପାଣିଗ୍ରାହୀ", "dalai": "ଦଳାଇ",
    "baral": "ବରାଳ", "ojha": "ଓଝା", "sarangi": "ଷଡ଼ଙ୍ଗୀ", "nath": "ନାଥ", "bhuyan": "ଭୂୟାଁ",
    # given names
    "gopal": "ଗୋପାଳ", "kamal": "କମଳ", "vishal": "ବିଶାଳ", "bishal": "ବିଶାଳ", "mangal": "ମଙ୍ଗଳ",
    "kailash": "କୈଳାସ", "nirmal": "ନିର୍ମଳ", "bimal": "ବିମଳ", "kamala": "କମଳା", "kalpana": "କଳ୍ପନା",
    "jagannath": "ଜଗନ୍ନାଥ", "jagannatha": "ଜଗନ୍ନାଥ", "debashis": "ଦେବାଶିଷ", "debasish": "ଦେବାଶିଷ",
    "subhashree": "ଶୁଭଶ୍ରୀ", "subhasree": "ଶୁଭଶ୍ରୀ", "smruti": "ସ୍ମୃତି", "smriti": "ସ୍ମୃତି",
    "sasmita": "ସସ୍ମିତା", "manas": "ମାନସ", "biswajit": "ବିଶ୍ୱଜିତ", "bijay": "ବିଜୟ", "puja": "ପୂଜା",
    "pooja": "ପୂଜା", "kali": "କାଳୀ", "ganga": "ଗଙ୍ଗା", "balaram": "ବଳରାମ", "balabhadra": "ବଳଭଦ୍ର",
    "subhash": "ସୁଭାଷ", "subhas": "ସୁଭାଷ", "anirban": "ଅନିର୍ବାଣ", "mousumi": "ମୌସୁମୀ",
    "moumita": "ମୌମିତା", "sourav": "ସୌରଭ", "saurav": "ସୌରଭ", "abhishek": "ଅଭିଷେକ",
    "ashutosh": "ଆଶୁତୋଷ", "prasanta": "ପ୍ରଶାନ୍ତ", "prashant": "ପ୍ରଶାନ୍ତ", "sushanta": "ସୁଶାନ୍ତ",
    "sujata": "ସୁଜାତା", "rajib": "ରାଜୀବ", "rajiv": "ରାଜୀବ", "abhijit": "ଅଭିଜିତ",
    # Bengali and other names often heard in Odisha
    "chatterjee": "ଚାଟାର୍ଜୀ", "banerjee": "ବାନାର୍ଜୀ", "mukherjee": "ମୁଖାର୍ଜୀ", "ganguly": "ଗାଙ୍ଗୁଲି",
    "bhattacharya": "ଭଟ୍ଟାଚାର୍ଯ୍ୟ", "chakraborty": "ଚକ୍ରବର୍ତ୍ତୀ", "ghosh": "ଘୋଷ", "bose": "ବୋଷ",
    "basu": "ବସୁ", "dutta": "ଦତ୍ତ", "sarkar": "ସରକାର", "mitra": "ମିତ୍ର", "saha": "ସାହା",
    "mondal": "ମଣ୍ଡଳ", "mandal": "ମଣ୍ଡଳ", "majumdar": "ମଜୁମଦାର", "pal": "ପାଲ", "biswas": "ବିଶ୍ୱାସ",
    "chowdhury": "ଚୌଧୁରୀ", "pandey": "ପାଣ୍ଡେ", "shukla": "ଶୁକ୍ଳା", "yadav": "ଯାଦବ", "singh": "ସିଂ",
    "agarwal": "ଅଗ୍ରୱାଲ", "jain": "ଜୈନ", "shah": "ଶାହ", "patel": "ପଟେଲ", "reddy": "ରେଡ୍ଡି",
    "rao": "ରାଓ", "iyer": "ଆୟାର", "nair": "ନାୟାର", "menon": "ମେନନ", "surya": "ସୂର୍ଯ୍ୟ",
    "sabarna": "ସାବର୍ଣ୍ଣ", "savarna": "ସାବର୍ଣ୍ଣ",
}

# Places typed in English, the whole name: cities, rivers, the sea's or ocean's own name, countries
_PLACES = {
    "bhubaneswar": "ଭୁବନେଶ୍ୱର", "bhubaneshwar": "ଭୁବନେଶ୍ୱର", "cuttack": "କଟକ", "rourkela": "ରାଉରକେଲା",
    "sambalpur": "ସମ୍ବଲପୁର", "berhampur": "ବ୍ରହ୍ମପୁର", "brahmapur": "ବ୍ରହ୍ମପୁର", "balasore": "ବାଲେଶ୍ୱର",
    "baleswar": "ବାଲେଶ୍ୱର", "puri": "ପୁରୀ", "konark": "କୋଣାର୍କ", "jajpur": "ଯାଜପୁର",
    "kolkata": "କୋଲକାତା", "calcutta": "କୋଲକାତା", "delhi": "ଦିଲ୍ଲୀ", "new delhi": "ନୂଆଦିଲ୍ଲୀ",
    "mumbai": "ମୁମ୍ବାଇ", "chennai": "ଚେନ୍ନାଇ", "bengaluru": "ବେଙ୍ଗାଲୁରୁ", "bangalore": "ବେଙ୍ଗାଲୁରୁ",
    "hyderabad": "ହାଇଦ୍ରାବାଦ", "howrah": "ହାୱଡ଼ା", "hooghly": "ହୁଗୁଳି", "hugli": "ହୁଗୁଳି", "new york": "ନ୍ୟୁୟର୍କ", "new jersey": "ନ୍ୟୁଜର୍ସି", "london": "ଲଣ୍ଡନ",
    "toronto": "ଟରୋଣ୍ଟୋ", "chicago": "ଶିକାଗୋ", "houston": "ହ୍ୟୁଷ୍ଟନ", "dallas": "ଡାଲାସ",
    "san francisco": "ସାନ ଫ୍ରାନସିସ୍କୋ", "sydney": "ସିଡନୀ", "melbourne": "ମେଲବୋର୍ନ", "dubai": "ଦୁବାଇ",
    "singapore": "ସିଙ୍ଗାପୁର", "dhaka": "ଢାକା", "ranchi": "ରାଞ୍ଚି", "guwahati": "ଗୁଆହାଟି",
    "jamshedpur": "ଜାମସେଦପୁର", "durgapur": "ଦୁର୍ଗାପୁର", "asansol": "ଆସାନସୋଲ", "patna": "ପାଟନା",
    "siliguri": "ଶିଲିଗୁଡ଼ି",
    # rivers
    "mahanadi": "ମହାନଦୀ", "brahmani": "ବ୍ରାହ୍ମଣୀ", "baitarani": "ବୈତରଣୀ", "subarnarekha": "ସୁବର୍ଣ୍ଣରେଖା",
    "kathajodi": "କାଠଯୋଡ଼ି", "rushikulya": "ଋଷିକୁଲ୍ୟା", "damodar": "ଦାମୋଦର", "teesta": "ତିସ୍ତା",
    # mountains
    "himalaya": "ହିମାଳୟ", "himalayas": "ହିମାଳୟ",
    # seas and oceans, the part before "sea" / "ocean"
    "arabian": "ଆରବ", "indian": "ଭାରତ", "atlantic": "ଆଟଲାଣ୍ଟିକ", "caribbean": "କ୍ୟାରିବିଆନ",
    "andaman": "ଆଣ୍ଡାମାନ", "laccadive": "ଲାକ୍ଷାଦ୍ୱୀପ", "southern": "ଦକ୍ଷିଣ",
    # countries
    "united states": "ଆମେରିକା", "united states of america": "ଆମେରିକା", "usa": "ଆମେରିକା",
    "america": "ଆମେରିକା", "england": "ଇଂଲଣ୍ଡ", "australia": "ଅଷ୍ଟ୍ରେଲିଆ", "new zealand": "ନ୍ୟୁଜିଲାଣ୍ଡ",
    "malaysia": "ମାଲେସିଆ", "united arab emirates": "ସଂଯୁକ୍ତ ଆରବ ଏମିରେଟ୍ସ",
    "uae": "ସଂଯୁକ୍ତ ଆରବ ଏମିରେଟ୍ସ", "germany": "ଜର୍ମାନୀ", "france": "ଫ୍ରାନ୍ସ", "netherlands": "ନେଦରଲାଣ୍ଡ",
    "ireland": "ଆୟର୍ଲାଣ୍ଡ", "italy": "ଇଟାଲୀ", "switzerland": "ସ୍ୱିଜରଲାଣ୍ଡ", "bangladesh": "ବାଂଲାଦେଶ",
    "saudi arabia": "ସାଉଦି ଆରବ", "kuwait": "କୁଏତ", "qatar": "କତାର", "bahrain": "ବାହାରିନ",
    "indonesia": "ଇଣ୍ଡୋନେସିଆ", "thailand": "ଥାଇଲାଣ୍ଡ", "mauritius": "ମରିସସ", "canada": "କାନାଡା",
    "south africa": "ଦକ୍ଷିଣ ଆଫ୍ରିକା", "kenya": "କେନିଆ", "tanzania": "ତାଞ୍ଜାନିଆ", "uganda": "ଉଗାଣ୍ଡା",
    "guyana": "ଗାୟାନା", "suriname": "ସୁରିନାମ", "trinidad and tobago": "ତ୍ରିନିଦାଦ ଓ ଟୋବାଗୋ",
}

_NASALS = (
    # ଂ or ନ୍ before a stop -> that stop's own nasal: ଗଂଗା -> ଗଙ୍ଗା, ସଂଜୟ -> ସଞ୍ଜୟ, ପାଂଡେ -> ପାଣ୍ଡେ,
    # ଆନଂଦ -> ଆନନ୍ଦ, ଚଂପା -> ଚମ୍ପା. ଂ stays before ଯ ର ଲ ବ ଶ ଷ ସ ହ (ସଂଯମ, ସିଂହ).
    ("(?:ଂ|ନ୍)(?=[କଖଗଘ])", "ଙ୍"),
    ("(?:ଂ|ନ୍)(?=[ଚଛଜଝ])", "ଞ୍"),
    ("ଂ(?=[ଟଠଡଢ])", "ଣ୍"),
    ("ଂ(?=[ତଥଦଧନ])", "ନ୍"),
    ("ଂ(?=[ପଫବଭମ])", "ମ୍"),
)


def _script_rules(s: str) -> str:
    """Odia spelling of a word written letter by letter from Devanagari."""
    # व: ୱ under a letter (ଦ୍ୱ, ଶ୍ୱ, ସ୍ୱ), ବ everywhere else (ସର୍ବ, ବିଷ୍ଣୁ)
    s = s.replace("ର୍ଵ", "ର୍ବ").replace("୍ଵ", "୍ୱ").replace("ଵ", "ବ")
    for pattern, nasal in _NASALS:
        s = re.sub(pattern, nasal, s)
    # The ya-phala is written with ୟ (ସତ୍ୟ, ବ୍ୟାସ), and र्य as ର୍ଯ୍ୟ (ସୂର୍ଯ୍ୟ, ଆଚାର୍ଯ୍ୟ)
    s = re.sub("\u0b30\u0b4d\u0b2f(?!\u0b4d)", "\u0b30\u0b4d\u0b2f\u0b4d\u0b5f", s)
    s = re.sub("(?<!\u0b30)\u0b4d\u0b2f", "\u0b4d\u0b5f", s)
    # य after a vowel is ୟ (ପ୍ରିୟା, ବିଜୟ); a word's first letter (ଯମୁନା) and ଯ after ଂ (ସଂଯମ) stay ଯ
    s = re.sub("(?<=[^\\s\u0b4d\u0b02-])\u0b2f", "\u0b5f", s)
    return s


_known = None


def _known_forms():
    """{written form: Odia} for _NAMES (one word) and _PLACES (the whole name), made the way the
    builder writes them, so the table follows any change to the Devanagari tables or rules."""
    global _known
    if _known is None:
        words, whole = {}, {}
        try:
            from app.services import sankalpa_text as st
            from app.services import sankalpa_translate as tr

            def written(dev):
                s = tr.natural_devanagari(dev, anusvara=False).replace("ॉ", "ा").replace("ऑ", "आ")
                return _script_rules(st.to_script(s, "or"))

            for en, od in _NAMES.items():
                words.setdefault(written(st.latin_to_script(en, st.DEV)), od)
            country = getattr(tr, "_COUNTRY_DEV", {})
            sea = getattr(tr, "_SEA_DEV", {})
            for en, od in _PLACES.items():
                for dev in (st.latin_to_script(en, st.DEV), st.city_word(en, st.DEV),
                            st._feature_name(en, st.DEV), country.get(en), sea.get(en)):
                    if dev and not st._has_latin(dev):
                        whole.setdefault(written(dev), od)
        except Exception:
            pass
        _known = (words, whole)
    return _known


def fix(s: str) -> str:
    """Odia written letter by letter from Devanagari -> the way Odia is written, then the usual
    Odia form of a known name or place (ମୋହଂତୀ -> ମହାନ୍ତି, ଅମେରିକା -> ଆମେରିକା)."""
    s = _script_rules(s)
    words, whole = _known_forms()
    if s in whole:
        return whole[s]
    return " ".join(words.get(w, w) for w in s.split(" "))
