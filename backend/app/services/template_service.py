"""
Service to replace template variables with actual data from database and external sources
"""
from typing import Any, Dict, List, Optional
from datetime import datetime, timezone
from app.models import User, FamilyMember, Language
from app.services.astronomical_service import (
    get_astronomical_data,
    local_wall_time,
    resolve_place,
    timezone_for_place,
)
from app.services.sankalpa_text import (
    INTENT,
    TE,
    city_word,
    closing_line,
    deity_for_pooja,
    geo_feature_line,
    gotra_word,
    invocation_for_pooja,
    latin_to_script,
    nakshatra_word,
    normalize_sankalpa_text,
    person_lines,
    rashi_word,
    script_for,
)
from app.services.continent_dweepa_varsha import (
    parse_coords,
    resolve_geographical_reference,
    template_language_to_iso,
)
from app.services.location_service import get_nearby_geographical_features
import re


def template_is_telugu(template_language: Optional[str]) -> bool:
    """True when the sankalpam template language is Telugu (DB enum or ISO)."""
    tl = (template_language or "").strip().lower()
    if tl.startswith("language."):
        tl = tl.split(".")[-1]
    return tl in ("te", "telugu") or "telugu" in tl


def is_telugu_template_language(
    template_language: Optional[str],
    language_enum: Optional[Language] = None,
) -> bool:
    """
    Telugu template detection: prefer DB enum (handles str vs Enum from SQLAlchemy),
    then string codes, then template text is not needed here.
    """
    if language_enum is not None:
        if isinstance(language_enum, Language):
            if language_enum == Language.TELUGU:
                return True
        else:
            ev = str(language_enum).strip().lower()
            if ev == Language.TELUGU.value or ev.endswith("telugu"):
                return True
    return template_is_telugu(template_language)


# Zero-width / invisible chars inside pasted {{placeholders}} break dict lookup
_PLACEHOLDER_INNER_NORM = re.compile(r"[\u200b-\u200d\ufeff\u2060]+")


def replace_variables(text: str, variables: Dict[str, str]) -> str:
    """
    Replace every {{name}} in the template; missing keys substitute to empty string.
    """

    def _repl(m: re.Match) -> str:
        inner = _PLACEHOLDER_INNER_NORM.sub("", (m.group(1) or "")).strip()
        return str(variables.get(inner, ""))

    return re.sub(r"\{\{([^}]+)\}\}", _repl, text)

def identify_variables(text: str) -> list[str]:
    """
    Identify variables in the text.
    Variables should be in the format {{variable_name}} or {{variable.name}}.
    Returns a list of unique variable names found.
    """
    # Pattern to match {{variable_name}} or {{variable.name}}
    pattern = r'\{\{([^}]+)\}\}'
    matches = re.findall(pattern, text)
    
    # Remove duplicates and return unique variable names
    unique_variables = list(set(matches))
    return sorted(unique_variables)

_SPOUSE_RELATIONS = ("wife", "spouse", "husband")


def _template_lang(template_language: Optional[str], template_language_enum: Optional[Language], is_telugu: bool) -> str:
    """te / hi / sa / en ... for the template."""
    if is_telugu:
        return "te"
    return template_language_to_iso(template_language, template_language_enum)


def _is_female_user(user: User) -> bool:
    g = getattr(user, "gender", None)
    g = str(getattr(g, "value", g) or "").strip().lower()
    return g.endswith("female") or g in ("f", "woman")


async def get_all_variables(
    user: User,
    family_members: list[FamilyMember],
    location_city: str,
    location_state: str,
    location_country: str,
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    date: Optional[datetime] = None,
    pooja_name: Optional[str] = None,
    template_language: str = "sanskrit",
    template_language_enum: Optional[Language] = None,
    override_gotram: Optional[str] = None,
    override_birth_nakshatra: Optional[str] = None,
    override_birth_rashi: Optional[str] = None,
    sankalpa_intent: Optional[str] = None,
    output_telugu_preference: Optional[bool] = None,
) -> Dict[str, str]:
    """
    Gather all variables needed for Sankalpam template replacement.
    Returns a dictionary mapping variable names to their values (all strings).

    For a Telugu, Hindi or Sanskrit template every word is in that script, with the same
    spelling as the pooja page (app.services.sankalpa_text). Supported variables:
    - Kartā: {{user_name}}, {{gotram}}, {{birth_nakshatra}}, {{birth_rashi}}, {{karta_lines}}
      (the whole śrīmataḥ ... gotrasya ... nāmadheyasya ... mama sakuṭumbasya block), {{family_members}}
    - Calendar: {{samvathsarE}}, {{ayanam}}, {{rithou}}, {{mAsE}}, {{pakshE}}, {{thithou}}, {{vAsara}},
      {{nakshatra}}, {{yoga}}, {{karaNa}}, {{rashi}} (see astronomical_service for what each holds)
    - Place: {{geographical_reference}}, {{location_city}}, {{current_location}}, {{geographical_feature}},
      {{nearby_river}}, {{nearby_mountain}}, {{nearby_sea}}, {{nearby_ocean}}
    - Purpose and offering: {{invocation}}, {{sankalpa_intent}}, {{devata_preetyartham}},
      {{sankalpa_closing}}, {{pooja_name}}
    - Birth details (not part of a traditional sankalpam, kept for other templates): {{birth_place}},
      {{birth_city}}, {{birth_state}}, {{birth_country}}, {{birth_date}}, {{birth_time}}
    - Date: {{date}}, {{time}}, {{date_formatted}} (clock time at the place)
    """
    if date is None:
        date = datetime.now(timezone.utc)

    variables: Dict[str, Any] = {}

    # Prefer the DB Language enum so SQLAlchemy str/enum quirks do not skip the Telugu path
    is_telugu = is_telugu_template_language(template_language, template_language_enum)
    lang = _template_lang(template_language, template_language_enum, is_telugu)
    indic = lang != "en"
    script = script_for(lang)
    astro_lang = "telugu" if is_telugu else (template_language or "sanskrit")

    def in_script(text: Optional[str]) -> str:
        t = (text or "").strip()
        return latin_to_script(t, script) if indic and t else t

    # Kartā
    first = (user.first_name or "").strip()
    last = (user.last_name or "").strip()
    variables["user_first_name"] = in_script(first)
    variables["user_last_name"] = in_script(last)
    variables["user_name"] = in_script(f"{first} {last}".strip())
    gotra_raw = ((override_gotram if override_gotram is not None else user.gotram) or "").strip()
    variables["gotram"] = gotra_word(gotra_raw, script) if (indic and gotra_raw) else gotra_raw

    # Birth details
    if is_telugu:
        from app.services.telugu_sankalpam_output import (
            format_birth_date_telugu,
            format_birth_time_telugu,
            force_telugu_place_segment,
        )

        variables["birth_city"] = force_telugu_place_segment(user.birth_city or "")
        variables["birth_state"] = force_telugu_place_segment(user.birth_state or "")
        variables["birth_country"] = force_telugu_place_segment(user.birth_country or "")
        variables["birth_time"] = format_birth_time_telugu(user.birth_time or "")
        variables["birth_date"] = format_birth_date_telugu(user.birth_date)
    else:
        variables["birth_city"] = user.birth_city or ""
        variables["birth_state"] = user.birth_state or ""
        variables["birth_country"] = user.birth_country or ""
        variables["birth_time"] = user.birth_time or ""
        variables["birth_date"] = user.birth_date.strftime("%Y-%m-%d") if user.birth_date else ""
    variables["birth_place"] = ", ".join(
        p for p in (variables["birth_city"], variables["birth_state"], variables["birth_country"]) if p
    )

    # Place of the pooja
    from app.services.translation_service import translate_location

    _tr_lang = "telugu" if is_telugu else ("hindi" if lang == "hi" else "sanskrit")
    translated_location = translate_location(
        city=location_city,
        state=location_state,
        country=location_country,
        language=_tr_lang,
    )
    if is_telugu:
        _cs = force_telugu_place_segment(translated_location["state"] or location_state or "")
        _cco = force_telugu_place_segment(translated_location["country"] or location_country or "")
        variables["location_city"] = city_word(location_city, script)
        variables["location_state"] = _cs
        variables["location_country"] = _cco
        variables["current_location"] = ", ".join(x for x in (variables["location_city"], _cs) if x)
    elif indic:
        variables["location_city"] = city_word(location_city, script)
        variables["location_state"] = translated_location["state"] or location_state or ""
        variables["location_country"] = translated_location["country"] or location_country or ""
        variables["current_location"] = ", ".join(
            x for x in (variables["location_city"], variables["location_state"]) if x
        )
    else:
        variables["location_city"] = translated_location["city"] or location_city or ""
        variables["location_state"] = translated_location["state"] or location_state or ""
        variables["location_country"] = translated_location["country"] or location_country or ""
        variables["current_location"] = ", ".join(
            x for x in (variables["location_city"], variables["location_state"]) if x
        )
    variables["location_city_en"] = location_city
    variables["location_state_en"] = location_state
    variables["location_country_en"] = location_country

    # Calendar for this moment at this place (computed in-house, no guessing)
    latitude, longitude = await resolve_place(latitude, longitude, location_city, location_state, location_country)
    tz = timezone_for_place(location_country, location_state, longitude)
    local_now = local_wall_time(date, tz)
    astronomical_data = await get_astronomical_data(
        local_now,
        latitude,
        longitude,
        location_city=location_city,
        location_state=location_state,
        location_country=location_country,
        template_language=astro_lang,
    )
    variables.update(astronomical_data)

    # Birth nakshatra / rashi: from the profile or the ritual overrides only, the same as the pooja
    # page. When the profile has none, the "... nakshatre ... rashau jatasya" line is left out
    # (it used to be filled from a guessed calendar, which gave a wrong star).
    bn_profile = ((override_birth_nakshatra if override_birth_nakshatra is not None else user.birth_nakshatra) or "").strip()
    br_profile = ((override_birth_rashi if override_birth_rashi is not None else user.birth_rashi) or "").strip()
    variables["birth_nakshatra"] = ""
    variables["birth_rashi"] = ""
    if bn_profile:
        variables["birth_nakshatra"] = nakshatra_word(bn_profile, script) if indic else bn_profile
    if br_profile:
        variables["birth_rashi"] = rashi_word(br_profile, script) if indic else br_profile

    # Geographical features near the place of the pooja
    geo_features = await get_nearby_geographical_features(
        lat=str(latitude) if latitude is not None else None,
        lon=str(longitude) if longitude is not None else None,
        city=location_city,
        state=location_state,
        country=location_country,
    )
    variables["nearby_river"] = geo_features.get("river") or ""
    variables["nearby_mountain"] = geo_features.get("mountain") or ""
    variables["nearby_sea"] = geo_features.get("sea") or ""
    variables["nearby_ocean"] = geo_features.get("ocean") or ""

    if indic:
        variables["geographical_feature"] = geo_feature_line(
            {
                "nearby_river": variables["nearby_river"],
                "nearby_sea": variables["nearby_sea"],
                "nearby_ocean": variables["nearby_ocean"],
                "nearby_mountain": variables["nearby_mountain"],
                "primary_geographical_feature": geo_features.get("primary_feature") or "",
            },
            script,
        )
    else:
        from app.services.translation_service import translate_geographical_feature

        if geo_features.get("river"):
            variables["geographical_feature"] = f"{translate_geographical_feature(geo_features['river'], 'river', template_language)} nadi tere"
        elif geo_features.get("sea"):
            variables["geographical_feature"] = f"{translate_geographical_feature(geo_features['sea'], 'sea', template_language)} samudra tere"
        elif geo_features.get("ocean"):
            variables["geographical_feature"] = f"{translate_geographical_feature(geo_features['ocean'], 'ocean', template_language)} samudra tere"
        elif geo_features.get("mountain"):
            variables["geographical_feature"] = f"{translate_geographical_feature(geo_features['mountain'], 'mountain', template_language)} parvata pArshvE"
        else:
            variables["geographical_feature"] = geo_features.get("primary_feature") or ""

    # Family: names in the template's script; the spouse is named on its own in karta_lines
    spouse_name = ""
    others: List[str] = []
    family_list: List[str] = []
    for member in family_members:
        raw = (member.name or "").strip()
        if not raw:
            continue
        rel = (member.relation or "").strip()
        if indic:
            n = in_script(raw)
            family_list.append(n)
            if rel.lower() in _SPOUSE_RELATIONS and not spouse_name:
                spouse_name = n
            else:
                others.append(n)
        else:
            family_list.append(f"{raw} ({rel})" if rel else raw)
    variables["family_members"] = ", ".join(family_list) if family_list else ("" if indic else "None")
    variables["family_members_count"] = str(len(family_members))

    # Pooja / generic sankalpam title
    if pooja_name:
        if is_telugu:
            from app.services.divineapi_service import _english_to_telugu, _TE_POOJA_NAMES

            _pn = pooja_name.strip()
            _mapped = _english_to_telugu(_pn, _TE_POOJA_NAMES)
            variables["pooja_name"] = in_script(_pn) if _mapped.strip().lower() == _pn.lower() else _mapped
        else:
            variables["pooja_name"] = pooja_name
    else:
        variables["pooja_name"] = "సాధారణ సంకల్పం" if is_telugu else "Pooja"

    # Date and time at the place (Telugu month names; digits stay 0-9)
    if is_telugu:
        variables["date"] = format_birth_date_telugu(local_now)
        variables["time"] = format_birth_time_telugu(local_now.strftime("%H:%M"))
        variables["date_formatted"] = format_birth_date_telugu(local_now)
    else:
        variables["date"] = local_now.strftime("%Y-%m-%d")
        variables["time"] = local_now.strftime("%H:%M")
        variables["date_formatted"] = local_now.strftime("%B %d, %Y")

    # Puranic dvīpa / varṣa by continent (all Indic scripts)
    geo_iso = template_language_to_iso(template_language, template_language_enum)
    lat_p, lon_p = parse_coords(latitude, longitude)
    variables["geographical_reference"] = resolve_geographical_reference(
        geo_iso, location_country, lat_p, lon_p
    )

    # Purpose, kartā block and offering, in the same words as the pooja page
    if indic:
        intent_key = (sankalpa_intent or "general").strip().lower()
        variables["sankalpa_intent"] = INTENT[script].get(intent_key, INTENT[script]["general"])
        variables["karta_lines"] = "\n".join(
            person_lines(
                script,
                variables["user_name"],
                variables["gotram"],
                _is_female_user(user),
                variables["birth_nakshatra"],
                variables["birth_rashi"],
                spouse_name,
                others,
            )
        )
        variables["invocation"] = invocation_for_pooja(pooja_name, script)
        deity = deity_for_pooja(pooja_name, script)
        variables["devata_preetyartham"] = (
            f"{deity} {'ప్రీత్యర్థం' if script == TE else 'प्रीत्यर्थं'}" if deity else ""
        )
        variables["sankalpa_closing"] = closing_line(pooja_name, script)
    else:
        for k in ("sankalpa_intent", "karta_lines", "invocation", "devata_preetyartham", "sankalpa_closing"):
            variables[k] = ""

    return {k: "" if v is None else str(v) for k, v in variables.items()}


async def replace_template_variables(
    template_text: str,
    variables: Dict[str, str]
) -> str:
    """
    Replace all variables in template text with actual values, then fix the known spelling
    slips and drop lines whose value came out empty (see sankalpa_text.normalize_sankalpa_text).
    """
    return normalize_sankalpa_text(replace_variables(template_text, variables))
