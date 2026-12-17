# -*- coding: utf-8 -*-
"""
Lakshmi Pooja sankalpam, Sanskrit (Devanagari).

The text is built by app.services.sankalpa_text.build_sankalpam, so every pooja and every
language follows the same traditional order and uses the same computed panchang. Only the
opening invocation belongs to this pooja. (Until 2026-12-07 this file held its own copy of
the text and asked the Divine API for the panchang itself.)
"""

from app.services.sankalpa_text import build_sankalpam

LANGUAGE = "sa"
POOJA_NAME = "Lakshmi Pooja"
INVOCATION = "ॐ श्रीमहालक्ष्म्यै नमः ॥"


async def generate_sankalpam_text(data: dict) -> str:
    from app.services.panchang_calendar import compute_panchang, local_time_now, to_float

    panchang = data.get("panchang")
    if not panchang:
        tz = to_float(data.get("timezone_offset_hours"))
        tz = 5.5 if tz is None else tz
        panchang = compute_panchang(
            local_time_now(tz), tz, to_float(data.get("latitude")), to_float(data.get("longitude"))
        )
    text, names = build_sankalpam(LANGUAGE, data, panchang, data.get("pooja_name") or POOJA_NAME, INVOCATION)
    data["_sankalpa_highlight_names"] = names
    return text
