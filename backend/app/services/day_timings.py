"""
Rahu kaal and Durmuhurta from the real sunrise and sunset of a place.

Before this, both came from one fixed table for every city, built on a 06:00 sunrise and an
18:00 sunset. In Haridwar in December (sunrise about 07:00) or in the USA that gave wrong times.

Rahu kaal: the day (sunrise to sunset) is cut into 8 equal parts, and the weekday picks one:
    Monday 2, Saturday 3, Friday 4, Wednesday 5, Thursday 6, Tuesday 7, Sunday 8.
With a 06:00 sunrise this gives exactly the old table (Monday 07:30-09:00 and so on).

Durmuhurta: the day is cut into 15 muhurtas, and the night (sunset to next sunrise) into 15.
The weekday picks these (the list most printed panchangs use):
    Sunday 14; Monday 9 and 12; Tuesday 4, and 7 of the night; Wednesday 8;
    Thursday 6 and 12; Friday 4 and 9; Saturday 1 and 2.
Status: draft. The Durmuhurta list is to be checked by a pandit (RULEBOOK Section 4).

Without a usable place (no address, or the place could not be found), the old 06:00 / 18:00
day is used and the result says the times are approximate.
"""

from datetime import date, datetime, timedelta
from typing import Optional

RAHU_PART = {
    "Sunday": 8,
    "Monday": 2,
    "Tuesday": 7,
    "Wednesday": 5,
    "Thursday": 6,
    "Friday": 4,
    "Saturday": 3,
}

DURMUHURTA_DAY = {
    "Sunday": [14],
    "Monday": [9, 12],
    "Tuesday": [4],
    "Wednesday": [8],
    "Thursday": [6, 12],
    "Friday": [4, 9],
    "Saturday": [1, 2],
}

DURMUHURTA_NIGHT = {
    "Tuesday": [7],
}


def _valid_coords(lat: Optional[float], lon: Optional[float]) -> bool:
    if lat is None or lon is None:
        return False
    if abs(lat) < 1e-9 and abs(lon) < 1e-9:
        return False
    return -90.0 <= lat <= 90.0 and -180.0 <= lon <= 180.0


def sun_times(
    local_day: date, lat: float, lon: float, timezone_offset_hours: float
) -> Optional[tuple[datetime, datetime, datetime]]:
    """
    (sunrise, sunset, next sunrise) for that day at that place, as local clock times (no tzinfo).
    Standard sunrise: top edge of the Sun on the horizon, with the usual 34' for refraction.
    None near the poles, where the Sun may not rise or set.
    """
    if not _valid_coords(lat, lon):
        return None
    try:
        import ephem

        offset = timedelta(hours=timezone_offset_hours)
        obs = ephem.Observer()
        obs.lat = str(lat)
        obs.lon = str(lon)
        obs.elevation = 0
        obs.pressure = 0
        obs.horizon = "-0:34"
        local_midnight = datetime(local_day.year, local_day.month, local_day.day)
        obs.date = ephem.Date(local_midnight - offset)
        sun = ephem.Sun()
        sunrise = obs.next_rising(sun).datetime()
        obs.date = ephem.Date(sunrise)
        sunset = obs.next_setting(sun).datetime()
        obs.date = ephem.Date(sunset)
        next_sunrise = obs.next_rising(sun).datetime()
        return sunrise + offset, sunset + offset, next_sunrise + offset
    except Exception:
        return None


def _hhmm(dt: datetime) -> str:
    return dt.strftime("%H:%M")


def _window(start: datetime, end: datetime) -> str:
    return f"{_hhmm(start)}–{_hhmm(end)}"


def day_timings(
    weekday: str,
    now_local: datetime,
    lat: Optional[float] = None,
    lon: Optional[float] = None,
    timezone_offset_hours: float = 0.0,
    place: str = "",
) -> dict:
    """
    Today's Rahu kaal and Durmuhurta windows for the place, plus whether one is on right now.
    `now_local` is the clock time at the place (no tzinfo). Keys kept from the old fixed-table
    version, so the ticker and the welcome screen read it as before.
    """
    now_local = now_local.replace(tzinfo=None)
    times = sun_times(now_local.date(), lat, lon, timezone_offset_hours) if _valid_coords(lat, lon) else None
    if times:
        sunrise, sunset, next_sunrise = times
        basis = "sunrise"
    else:
        day0 = datetime(now_local.year, now_local.month, now_local.day)
        sunrise = day0 + timedelta(hours=6)
        sunset = day0 + timedelta(hours=18)
        next_sunrise = day0 + timedelta(days=1, hours=6)
        basis = "approximate"

    day_len = sunset - sunrise
    night_len = next_sunrise - sunset

    windows: list[tuple[datetime, datetime]] = []
    day_muhurta = day_len / 15
    for n in DURMUHURTA_DAY.get(weekday, []):
        start = sunrise + day_muhurta * (n - 1)
        windows.append((start, start + day_muhurta))
    night_muhurta = night_len / 15
    for n in DURMUHURTA_NIGHT.get(weekday, []):
        start = sunset + night_muhurta * (n - 1)
        windows.append((start, start + night_muhurta))

    # Muhurtas back to back (Saturday 1 and 2) read better as one window
    merged: list[tuple[datetime, datetime]] = []
    for s, e in windows:
        if merged and abs((s - merged[-1][1]).total_seconds()) < 1:
            merged[-1] = (merged[-1][0], e)
        else:
            merged.append((s, e))
    windows = merged

    rahu: Optional[tuple[datetime, datetime]] = None
    part = RAHU_PART.get(weekday)
    if part:
        eighth = day_len / 8
        start = sunrise + eighth * (part - 1)
        rahu = (start, start + eighth)

    in_durmuhurta = any(s <= now_local < e for s, e in windows)
    next_durmuhurta = next((_window(s, e) for s, e in windows if now_local < s), None)
    in_rahu = bool(rahu and rahu[0] <= now_local < rahu[1])

    return {
        "in_durmuhurta": in_durmuhurta,
        "in_rahu_kala": in_rahu,
        "durmuhurta_windows": [_window(s, e) for s, e in windows],
        "rahu_kala_window": _window(*rahu) if rahu else None,
        "next_durmuhurta": next_durmuhurta,
        "sunrise": _hhmm(sunrise),
        "sunset": _hhmm(sunset),
        "timing_basis": basis,
        "place": place if basis == "sunrise" else "",
    }
