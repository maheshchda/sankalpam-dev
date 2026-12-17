"""The sankalpam in English: plain words, names in simple Roman letters with capitals."""

LINES = {
    "list_and": " and ",
    "invocation": "Om. Salutations to Shri Mahaganapati.",
    "invocation_lakshmi": "Om. Salutations to Shri Mahalakshmi.",
    "opening": "To remove all my sins, and to please the Supreme Lord,",
    "muhurta": "at this good and auspicious time,",
    "vishnu": "in this world that moves by the will of Lord Mahavishnu,",
    "brahma": "today, in the second half of Lord Brahma's life,",
    "kalpa": "in the Shweta Varaha Kalpa,",
    "manvantara": "in the Vaivasvata Manvantara,",
    "kaliyuga": "in the first quarter of the twenty-eighth Kali Yuga,",
    "bharat": "in Bharata Khanda of Bharatavarsha, in Jambudvipa, south of Mount Meru,",
    "country": "in {country},",
    "city": "in the city of {city},",
    "river": "on the bank of the {name} river,",
    "sea": "on the shore of the {name} Sea,",
    "ocean": "on the shore of the {name} Ocean,",
    "mountain": "near the {name} mountains,",
    "calendar": "by the lunar calendar now in use,",
    "samvatsara": "in the year named {samvatsara},",
    "ayana_ritu": "in {ayana}, in the season of {ritu},",
    "masa_paksha": "in the month of {masa}, in {paksha},",
    "tithi_vara": "on {tithi}, a {vara},",
    "nakshatra_yoga_karana": "under {nakshatra} Nakshatra, in {yoga} Yoga and {karana} Karana,",
    "nakshatra_yoga": "under {nakshatra} Nakshatra, in {yoga} Yoga,",
    "good_day": "on this holy day, blessed with all these good qualities,",
    "karta": "I, {name}, of the {gotra} gotra,",
    "karta_no_gotra": "I, {name},",
    "birth_both": "born under {nakshatra} Nakshatra and the sign of {rashi},",
    "birth_nakshatra": "born under {nakshatra} Nakshatra,",
    "birth_rashi": "born under the sign of {rashi},",
    "with_wife": "with my wife {name},",
    "with_husband": "with my husband {name},",
    "with_others": "together with {names},",
    "family": "and with all my family,",
    "intent_general": (
        "for well-being, stability, courage, victory, freedom from fear, long life, "
        "good health and growing prosperity,"
    ),
    "intent_health": "for long life, good health and growing prosperity,",
    "intent_wealth": "for growth in wealth, food and prosperity,",
    "intent_papam": "to be freed from all sins,",
    "intent_business": "for the growth of my business,",
    "purusharthas": "and to attain the four goals of life: Dharma, Artha, Kama and Moksha,",
    "to_please": "to please {deity},",
    "close_pooja": "resolve to perform this pooja, with meditation, invocation and the sixteen offerings, as well as I can.",
    "close_tarpan": "resolve to offer tarpan to my ancestors.",
    "close_homa": "resolve to perform the homa, as well as I can.",
}

MASA = [
    "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada",
    "Ashwin", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna",
]
ADHIKA = "Adhika {masa}"
NIJA = "Nija {masa}"
TITHI = [
    "Pratipada, the first lunar day", "Dwitiya, the second lunar day", "Tritiya, the third lunar day",
    "Chaturthi, the fourth lunar day", "Panchami, the fifth lunar day", "Shashthi, the sixth lunar day",
    "Saptami, the seventh lunar day", "Ashtami, the eighth lunar day", "Navami, the ninth lunar day",
    "Dashami, the tenth lunar day", "Ekadashi, the eleventh lunar day", "Dwadashi, the twelfth lunar day",
    "Trayodashi, the thirteenth lunar day", "Chaturdashi, the fourteenth lunar day",
    "Purnima, the full moon day", "Amavasya, the new moon day",
]
VARA = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
NAKSHATRA = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
    "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha",
    "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishtha", "Shatabhisha",
    "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
]
RASHI = [
    "Mesha (Aries)", "Vrishabha (Taurus)", "Mithuna (Gemini)", "Karka (Cancer)", "Simha (Leo)",
    "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Scorpio)", "Dhanu (Sagittarius)",
    "Makara (Capricorn)", "Kumbha (Aquarius)", "Meena (Pisces)",
]
RITU = [
    "Vasanta (spring)", "Grishma (summer)", "Varsha (the rains)",
    "Sharad (autumn)", "Hemanta (early winter)", "Shishira (late winter)",
]
AYANA = {"Uttarayana": "Uttarayana", "Dakshinayana": "Dakshinayana"}
PAKSHA = {"Shukla": "Shukla Paksha, the bright half", "Krishna": "Krishna Paksha, the dark half"}
DEITY = {
    "lakshmi_kubera": "Shri Lakshmi and Kubera",
    "mrityunjaya": "Lord Mrityunjaya",
    "satyanarayana": "Lord Satyanarayana",
    "ganapati": "Shri Mahaganapati",
    "lakshmi": "Mother Mahalakshmi",
    "shiva": "Lord Samba Sadashiva",
    "kali": "Mother Kalika",
    "durga": "Mother Durga",
    "saraswati": "Mother Saraswati",
    "hanuman": "Shri Hanuman",
    "navagraha": "the Navagraha, the nine planetary deities",
    "ayur_devata": "Ayur Devata, the deity of long life",
    "vastu_purusha": "Vastu Purusha",
    "vishnu": "Lord Mahavishnu",
}
