# -*- coding: utf-8 -*-
"""
Calendar words for a sankalpam template: year (samvatsara), ayana, ritu, month, paksha, tithi,
vasara, nakshatra, yoga, karana and the Moon's rashi, for one moment at one place.

Everything is computed by app.services.panchang_calendar (sidereal Sun and Moon) and put into
words by app.services.sankalpa_text, so the Sankalpam page and the pooja page say the same thing.
Nothing here is guessed from the calendar month.

Template variables and what they hold (Telugu example for 7 Dec 2026, Hyderabad):
    {{samvathsarE}}  "పరాభవ నామ"     the template adds "సంవత్సరే"
    {{ayanam}}       "దక్షిణాయనే"     complete word
    {{rithou}}       "శరదృతౌ"        complete word
    {{mAsE}}         "కార్తీక"        the template adds "మాసే"
    {{pakshE}}       "కృష్ణ"          the template adds "పక్షే"
    {{thithou}}      "చతుర్దశ్యాం"    the template adds "తిథౌ"
    {{vAsara}}       "ఇందు వాసరే"     complete word
    {{nakshatra}}    "విశాఖా"         the template adds "నక్షత్రే"
    {{yoga}}         "సుకర్మ"         the template adds "యోగే"
    {{karaNa}}       "విష్టి"          the template adds "కరణే"
    {{rashi}}        "వృశ్చిక"        the Moon's rashi; the template adds "రాశౌ"
Hindi and Sanskrit templates get the same words in Devanagari (Hindi months are purnimanta).
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional, Tuple

from app.services.divineapi_service import (
    _estimate_timezone_offset,
    _language_to_iso,
    _resolve_coords_for_panchang,
)
from app.services.panchang_calendar import compute_panchang, to_float
from app.services.sankalpa_text import TE, panchang_words, rashi_word, script_for

ASTRO_KEYS = (
    "samvathsarE", "ayanam", "rithou", "mAsE", "pakshE", "thithou",
    "vAsara", "nakshatra", "yoga", "karaNa", "rashi",
)

_UK_NAMES = ("united kingdom", "uk", "gb", "great britain", "england", "scotland", "wales")


def timezone_for_place(country: Optional[str], state: Optional[str], longitude: Any = None) -> float:
    """UTC offset in hours: the country/state table first, else estimated from the longitude."""
    tz = _estimate_timezone_offset(country or "", state or "")
    if tz:
        return tz
    if (country or "").strip().lower() in _UK_NAMES:
        return 0.0
    lon = to_float(longitude)
    if lon is not None:
        return round(lon / 15.0 * 2) / 2
    return 0.0


def local_wall_time(date: Optional[datetime], tz_hours: float) -> datetime:
    """Clock time at the place. An aware datetime is converted; a naive one is taken as already local."""
    if date is None:
        date = datetime.now(timezone.utc)
    if date.tzinfo is not None:
        return date.astimezone(timezone(timedelta(hours=tz_hours))).replace(tzinfo=None)
    return date


async def resolve_place(
    latitude: Any,
    longitude: Any,
    location_city: str = "",
    location_state: str = "",
    location_country: str = "",
) -> Tuple[Optional[float], Optional[float]]:
    """Coordinates for the place; geocoded from city/state/country when missing or (0, 0)."""
    lat, lon = to_float(latitude), to_float(longitude)
    missing = lat is None or lon is None or (abs(lat) < 1e-9 and abs(lon) < 1e-9)
    if missing and (location_city or location_country):
        try:
            rl, rr = await _resolve_coords_for_panchang(location_city or "", location_state or "", location_country or "")
            if rl and rr:
                lat, lon = to_float(rl), to_float(rr)
        except Exception as e:
            print(f"[Panchang] Could not resolve coordinates: {e}")
    if lat is None or lon is None:
        return None, None
    return lat, lon


def astronomical_words(p: Dict[str, Any], lang: str) -> Dict[str, str]:
    """Template words for one computed panchang, in the template's script."""
    if (lang or "").strip().lower() == "en":
        return {
            "samvathsarE": f"{p['samvatsara']} nama",
            "ayanam": p["ayana"],
            "rithou": f"{p['ritu']} ritu",
            "mAsE": f"Adhika {p['masa']}" if p.get("adhika_masa") else p["masa"],
            "pakshE": p["paksha"],
            "thithou": p["tithi_name"],
            "vAsara": p["vara"],
            "nakshatra": p["nakshatra"],
            "yoga": p["yoga"],
            "karaNa": p["karana"],
            "rashi": p["rashi"],
        }
    script = script_for(lang)
    w = panchang_words(p, lang)
    return {
        "samvathsarE": f"{w['samvatsara']} {'నామ' if script == TE else 'नाम'}",
        "ayanam": w["ayana"],
        "rithou": w["ritu"],
        "mAsE": w["masa"],
        "pakshE": w["paksha"],
        "thithou": w["tithi"],
        "vAsara": w["vasara"],
        "nakshatra": w["nakshatra"],
        "yoga": w["yoga"],
        "karaNa": w["karana"],
        "rashi": rashi_word(p["rashi"], script),
    }


async def get_astronomical_data(
    date: Optional[datetime],
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    location_city: str = "",
    location_state: str = "",
    location_country: str = "",
    template_language: str = "sanskrit",
) -> Dict[str, str]:
    """
    Calendar words for `date` at the place. An aware `date` (the browser sends UTC) is turned
    into the clock time at the place; a naive one is taken as the clock time there already.
    Returns the ASTRO_KEYS above, plus local_datetime (ISO, minutes) and timezone_offset.
    """
    lang = "te" if "telugu" in str(template_language or "").lower() else _language_to_iso(template_language)
    lat, lon = await resolve_place(latitude, longitude, location_city, location_state, location_country)
    tz = timezone_for_place(location_country, location_state, lon)
    local = local_wall_time(date, tz)
    try:
        p = compute_panchang(local, tz, lat, lon)
        out = astronomical_words(p, lang)
    except Exception as e:
        print(f"[Panchang] Could not compute the panchang for the sankalpam: {e}")
        out = {k: "" for k in ASTRO_KEYS}
    out["local_datetime"] = local.isoformat(timespec="minutes")
    out["timezone_offset"] = str(tz)
    return out
