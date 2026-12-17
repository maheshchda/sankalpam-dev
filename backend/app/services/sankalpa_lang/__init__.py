"""
The sankalpam's lines and calendar names in each language (app.services.sankalpa_translate).

Every module here has the same names:

LINES: the lines, in the order of the sankalpam. {slot}s are filled in; a line whose slot is
    empty is left out. A key ending in _f is the line for a woman (when it differs).
    list_and                    joins the last two family names (" and ")
    invocation                  Om, salutation to Mahaganapati
    invocation_lakshmi          Om, salutation to Mahalakshmi (a Lakshmi pooja)
    opening                     to remove all my sins and to please the Supreme Lord
    muhurta                     at this good and auspicious time
    vishnu                      in this world that runs by the command of Mahavishnu
    brahma                      today, in the second half of Brahma's life
    kalpa                       in the Shweta Varaha kalpa
    manvantara                  in the Vaivasvata manvantara
    kaliyuga                    in the first quarter of the 28th Kali Yuga
    bharat                      in Jambudvipa, Bharatavarsha, Bharata Khanda, south of Meru
    country       {country}     outside India: in <country>
    city          {city}        in the city of <city>
    river / sea / ocean / mountain   {name}   on the bank of / shore of / near
    calendar                    by the lunar calendar in use now
    samvatsara    {samvatsara}  in the year named <samvatsara>
    ayana_ritu    {ayana} {ritu}
    masa_paksha   {masa} {paksha}
    tithi_vara    {tithi} {vara}
    nakshatra_yoga_karana  {nakshatra} {yoga} {karana}
    nakshatra_yoga         {nakshatra} {yoga}   (no karana known)
    good_day                    on this holy day with all these good qualities
    karta(_f)     {name} {gotra}   I, <name>, of the <gotra> gotra
    karta_no_gotra(_f)  {name}
    birth_both    {nakshatra} {rashi}; birth_nakshatra {nakshatra}; birth_rashi {rashi}
    with_wife / with_husband  {name}
    with_others   {names}       together with <the other family members>
    family                      with all my family
    intent_general / intent_health / intent_wealth / intent_papam / intent_business
    purusharthas                to attain dharma, artha, kama and moksha
    to_please     {deity}       to please <deity>
    close_pooja(_f) / close_tarpan(_f) / close_homa(_f)   resolve to perform (ends the sankalpam)

MASA (12, Chaitra first), ADHIKA / NIJA ("... {masa}"), TITHI (16: Pratipada .. Chaturdashi,
then Purnima, then Amavasya), VARA (7, Sunday first), NAKSHATRA (27, Ashwini first),
RASHI (12, Mesha first), RITU (6, Vasanta first), AYANA {"Uttarayana", "Dakshinayana"},
PAKSHA {"Shukla", "Krishna"}, DEITY (keys in sankalpa_translate._DEITY_KEYS).

Optional: YOGA (27), KARANA (11, as sankalpa_text._KARANA_EN), SAMVATSARA (60); without them
the names are written from Devanagari. ANUSVARA = False keeps ङ्ग, ञ्च as letters (Tamil,
Bengali, Odia). fix(s): a last touch for words written from Devanagari.
"""
