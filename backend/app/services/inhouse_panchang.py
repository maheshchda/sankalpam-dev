# -*- coding: utf-8 -*-
"""
In-house panchang (Krishnamurti sidereal Sun and Moon), used in place of DivineAPI
find-panchang for tithi / nakshatra / yoga / karana and the lunar month.

All the work is done by app.services.panchang_calendar, which uses the Swiss Ephemeris when
pyswisseph is installed and PyEphem otherwise. This module keeps the older function names
and the dict keys the rest of the code expects.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, Optional

from app.services.panchang_calendar import compute_panchang


def compute_panchang_dict(
    now: datetime,
    timezone_offset_hours: float,
    latitude: Optional[float],
    longitude: Optional[float],
) -> Optional[Dict[str, Any]]:
    """
    Same keys as the DivineAPI parsing in divineapi_service._fetch_panchang_for_today.
    `now` is the wall-clock time at the place; timezone_offset_hours is that place's UTC offset.
    Keys starting with "_" are extra detail for callers that want it (the full panchang is in "_panchang").
    """
    try:
        p = compute_panchang(now, timezone_offset_hours or 0.0, latitude, longitude)
    except Exception as e:
        print(f"[Panchang] In-house compute failed: {e}")
        return None
    return {
        "tithi": p["tithi"],
        "paksha": p["paksha"],
        "tithi_end_time": "",
        "nakshatra": p["nakshatra"],
        "nakshatra_end_time": "",
        "yoga": p["yoga"],
        "karana": p["karana"],
        "_source": f"inhouse_{p['engine']}_kp",
        "_sun_sidereal_deg": p["sun_sidereal_deg"],
        "_moon_sidereal_deg": p["moon_sidereal_deg"],
        "_panchang": p,
    }


def compute_chandramasa_english(
    now: datetime,
    timezone_offset_hours: float,
    latitude: Optional[float],
    longitude: Optional[float],
) -> Optional[str]:
    """Amanta lunar month name (Chaitra ... Phalguna), with 'Adhika ' in front for an adhika month."""
    try:
        p = compute_panchang(now, timezone_offset_hours or 0.0, latitude, longitude)
    except Exception:
        return None
    return f"Adhika {p['masa']}" if p.get("adhika_masa") else p["masa"]
