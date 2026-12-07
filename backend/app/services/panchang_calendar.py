# -*- coding: utf-8 -*-
"""
Panchang for one moment at one place, computed in-house from the Sun and the Moon.

This is the single source for every calendar value spoken in the sankalpam:
samvatsara, ayana, ritu, masa, paksha, tithi, vasara, nakshatra, yoga and karana.
Nothing here is guessed from the calendar date.

Rules (standard panchang definitions):
- tithi: (Moon - Sun) / 12 degrees, 30 in a lunar month. 1-15 Shukla (15 = Purnima),
  16-30 Krishna (30 = Amavasya).
- nakshatra: the Moon's sidereal longitude / 13 deg 20 min (27 nakshatras).
- yoga: (Sun + Moon) sidereal / 13 deg 20 min (27 yogas).
- karana: half a tithi (6 degrees), 60 in a month: Kimstughna, then Bava ... Vishti
  eight times, then Shakuni, Chatushpada, Naga.
- masa: amanta (chandramana), the way Telugu, Kannada and Marathi panchangams count:
  a month runs from one new moon to the next and is named by the sidereal sign the Sun is
  in at the new moon that starts it (Sun in Meena -> Chaitra, Mesha -> Vaishakha, ...).
  A month with no sankranti (the Sun stays in one sign) is adhika, with the name of the
  month after it.
- ritu: by lunar month, two months each from Chaitra: Vasanta, Grishma, Varsha, Sharad,
  Hemanta, Shishira.
- ayana: Uttarayana from Makara sankranti to Karka sankranti (Sun sidereal 270 to 90 deg),
  Dakshinayana for the other half.
- samvatsara: the 60-year cycle (Prabhava ...). The year begins at Chaitra Shukla Pratipada
  (Ugadi); the year that began at Ugadi 1987 was Prabhava.
- vasara: the Hindu day runs from sunrise to sunrise, so before sunrise it is still the day before.

Positions: the Swiss Ephemeris when pyswisseph is installed, otherwise PyEphem. Sidereal
longitudes use the Krishnamurti ayanamsa in both cases, so the two agree.
"""

from __future__ import annotations

import math
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional, Tuple

NAKSHATRA_SPAN = 360.0 / 27.0

TITHI_NAMES = [
    "Pratipada", "Dvitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami",
    "Ashtami", "Navami", "Dashami", "Ekadashi", "Dvadashi", "Trayodashi", "Chaturdashi",
]

NAKSHATRA_NAMES = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya",
    "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati",
    "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
    "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
]

YOGA_NAMES = [
    "Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti",
    "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi",
    "Vyatipata", "Variyan", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla",
    "Brahma", "Indra", "Vaidhriti",
]

MOVABLE_KARANAS = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti"]

MASA_NAMES = [
    "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada",
    "Ashvayuja", "Kartika", "Margashira", "Pushya", "Magha", "Phalguna",
]

RITU_NAMES = ["Vasanta", "Grishma", "Varsha", "Sharad", "Hemanta", "Shishira"]

RASHI_NAMES = [
    "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
    "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena",
]

SAMVATSARA_NAMES = [
    "Prabhava", "Vibhava", "Shukla", "Pramoduta", "Prajotpatti", "Angirasa", "Shrimukha",
    "Bhava", "Yuva", "Dhata", "Ishvara", "Bahudhanya", "Pramathi", "Vikrama", "Vrisha",
    "Chitrabhanu", "Svabhanu", "Tarana", "Parthiva", "Vyaya", "Sarvajit", "Sarvadhari",
    "Virodhi", "Vikriti", "Khara", "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi",
    "Hevilambi", "Vilambi", "Vikari", "Sharvari", "Plava", "Shubhakrit", "Shobhakrit",
    "Krodhi", "Vishvavasu", "Parabhava", "Plavanga", "Kilaka", "Saumya", "Sadharana",
    "Virodhikrit", "Paridhavi", "Pramadicha", "Ananda", "Rakshasa", "Nala", "Pingala",
    "Kalayukti", "Siddharthi", "Raudri", "Durmati", "Dundubhi", "Rudhirodgari", "Raktakshi",
    "Krodhana", "Akshaya",
]

# Sunday first, like Python's (weekday() + 1) % 7
VARA_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

_PRABHAVA_UGADI_YEAR = 1987


def _norm360(x: float) -> float:
    x = x % 360.0
    return x + 360.0 if x < 0 else x


def _julian_day(dt_utc: datetime) -> float:
    """Julian day (UT) of a UTC datetime."""
    epoch = datetime(2000, 1, 1, 12, 0, 0, tzinfo=timezone.utc)
    return 2451545.0 + (dt_utc - epoch).total_seconds() / 86400.0


def krishnamurti_ayanamsa(jd_ut: float) -> float:
    """
    Krishnamurti ayanamsa in degrees: 22 deg 21 min 50 sec at J1900, moved on by the general
    precession in longitude (IAU 1976). Within a few arc-seconds of the Swiss Ephemeris value
    for the years this app uses.
    """
    def precession_arcsec(t_centuries: float) -> float:
        return 5029.0966 * t_centuries + 1.11113 * t_centuries ** 2 - 0.000006 * t_centuries ** 3

    t = (jd_ut - 2451545.0) / 36525.0
    t0 = (2415020.0 - 2451545.0) / 36525.0
    return 22.363889 + (precession_arcsec(t) - precession_arcsec(t0)) / 3600.0


def _ephem_sun_moon_sidereal(dt_utc: datetime) -> Tuple[float, float]:
    import ephem

    d = ephem.Date(dt_utc.replace(tzinfo=None))
    sun = ephem.Sun(d)
    moon = ephem.Moon(d)

    def ecliptic_longitude(body) -> float:
        # Apparent geocentric position of date
        eq = ephem.Equatorial(body.g_ra, body.g_dec, epoch=d)
        return math.degrees(float(ephem.Ecliptic(eq, epoch=d).lon))

    ayan = krishnamurti_ayanamsa(_julian_day(dt_utc))
    return _norm360(ecliptic_longitude(sun) - ayan), _norm360(ecliptic_longitude(moon) - ayan)


def sun_moon_sidereal(dt_utc: datetime) -> Tuple[float, float, str]:
    """Sidereal (Krishnamurti) longitudes of the Sun and the Moon, and which engine gave them."""
    if dt_utc.tzinfo is None:
        dt_utc = dt_utc.replace(tzinfo=timezone.utc)
    try:
        import swisseph  # noqa: F401
        from app.services.swiss_ephemeris_engine import julian_day_ut_from_local, sidereal_sun_moon

        jd = julian_day_ut_from_local(dt_utc.replace(tzinfo=None), 0.0)
        sun, moon = sidereal_sun_moon(jd)
        return sun, moon, "swiss_ephemeris"
    except ImportError:
        pass
    except Exception as e:  # pragma: no cover - only when the Swiss files are broken
        print(f"[Panchang] Swiss Ephemeris failed, using PyEphem: {e}")
    sun, moon = _ephem_sun_moon_sidereal(dt_utc)
    return sun, moon, "pyephem"


def _sun_sign_at(dt_utc: datetime) -> int:
    sun, _moon, _src = sun_moon_sidereal(dt_utc)
    return int(sun // 30.0) % 12


def _new_moons_around(dt_utc: datetime) -> Tuple[datetime, datetime]:
    """The new moon that started the current lunar month and the one that ends it (UTC)."""
    import ephem

    d = ephem.Date(dt_utc.replace(tzinfo=None))
    prev_nm = ephem.previous_new_moon(d).datetime().replace(tzinfo=timezone.utc)
    next_nm = ephem.next_new_moon(d).datetime().replace(tzinfo=timezone.utc)
    return prev_nm, next_nm


def _valid_coords(lat: Optional[float], lon: Optional[float]) -> bool:
    if lat is None or lon is None:
        return False
    if abs(lat) < 1e-9 and abs(lon) < 1e-9:
        return False
    return -90.0 <= lat <= 90.0 and -180.0 <= lon <= 180.0


def _vara_index(dt_utc: datetime, local_dt: datetime, lat: Optional[float], lon: Optional[float]) -> Tuple[int, bool]:
    """
    Weekday of the Hindu day (sunrise to sunrise), Sunday = 0.
    Returns (index, before_sunrise). Without a usable place it keeps the calendar weekday.
    """
    civil = (local_dt.weekday() + 1) % 7
    if not _valid_coords(lat, lon):
        return civil, False
    try:
        import ephem

        obs = ephem.Observer()
        obs.lat = str(lat)
        obs.lon = str(lon)
        obs.elevation = 0
        local_midnight = local_dt.replace(hour=0, minute=0, second=0, microsecond=0)
        offset = local_dt - dt_utc.replace(tzinfo=None)
        obs.date = ephem.Date(local_midnight - offset)
        sunrise_utc = obs.next_rising(ephem.Sun()).datetime()
        sunrise_local = sunrise_utc + offset
        if sunrise_local.date() == local_dt.date() and local_dt < sunrise_local:
            return (civil - 1) % 7, True
        return civil, False
    except Exception:
        return civil, False


def compute_panchang(
    local_dt: datetime,
    timezone_offset_hours: float,
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
) -> Dict[str, Any]:
    """
    Full panchang for a local (wall-clock) time at a place.

    local_dt is the time on the clock where the pooja happens; timezone_offset_hours is that
    place's offset from UTC (5.5 for India).
    """
    if local_dt.tzinfo is not None:
        local_dt = local_dt.replace(tzinfo=None)
    dt_utc = (local_dt - timedelta(hours=timezone_offset_hours)).replace(tzinfo=timezone.utc)

    sun, moon, engine = sun_moon_sidereal(dt_utc)
    elong = _norm360(moon - sun)

    tithi_index = min(int(elong // 12.0), 29) + 1  # 1..30
    paksha = "Shukla" if tithi_index <= 15 else "Krishna"
    if tithi_index == 15:
        tithi_name = "Purnima"
    elif tithi_index == 30:
        tithi_name = "Amavasya"
    else:
        tithi_name = TITHI_NAMES[(tithi_index - 1) % 15]

    nak_index = int(moon // NAKSHATRA_SPAN) % 27
    yoga_index = int(_norm360(sun + moon) // NAKSHATRA_SPAN) % 27

    half = min(int(elong // 6.0), 59)  # 0..59
    if half == 0:
        karana = "Kimstughna"
    elif half <= 56:
        karana = MOVABLE_KARANAS[(half - 1) % 7]
    else:
        karana = ["Shakuni", "Chatushpada", "Naga"][half - 57]

    prev_nm, next_nm = _new_moons_around(dt_utc)
    sign_start = _sun_sign_at(prev_nm)
    sign_end = _sun_sign_at(next_nm)
    masa_index = (sign_start + 1) % 12
    adhika = sign_start == sign_end
    # The month right after an adhika month has the same name and is called nija
    nija = False
    if not adhika:
        try:
            before_prev, _ = _new_moons_around(prev_nm - timedelta(days=2))
            nija = _sun_sign_at(before_prev) == sign_start
        except Exception:
            nija = False

    ritu_index = masa_index // 2
    ayana = "Uttarayana" if (sun >= 270.0 or sun < 90.0) else "Dakshinayana"

    lunar_year = local_dt.year
    if local_dt.month <= 6 and masa_index >= 7:
        lunar_year -= 1
    samvatsara_index = (lunar_year - _PRABHAVA_UGADI_YEAR) % 60

    vara_index, before_sunrise = _vara_index(dt_utc, local_dt, latitude, longitude)

    return {
        "tithi": f"{paksha} {tithi_name}",
        "tithi_index": tithi_index,
        "tithi_name": tithi_name,
        "paksha": paksha,
        "nakshatra": NAKSHATRA_NAMES[nak_index],
        "nakshatra_index": nak_index,
        "rashi": RASHI_NAMES[int(moon // 30.0) % 12],
        "rashi_index": int(moon // 30.0) % 12,
        "yoga": YOGA_NAMES[yoga_index],
        "yoga_index": yoga_index,
        "karana": karana,
        "masa": MASA_NAMES[masa_index],
        "masa_index": masa_index,
        "adhika_masa": adhika,
        "nija_masa": nija,
        "ritu": RITU_NAMES[ritu_index],
        "ritu_index": ritu_index,
        "ayana": ayana,
        "samvatsara": SAMVATSARA_NAMES[samvatsara_index],
        "samvatsara_index": samvatsara_index,
        "vara": VARA_NAMES[vara_index],
        "vara_index": vara_index,
        "before_sunrise": before_sunrise,
        "sun_sidereal_deg": round(sun, 4),
        "moon_sidereal_deg": round(moon, 4),
        "engine": engine,
    }


def local_time_now(timezone_offset_hours: Optional[float]) -> datetime:
    """Wall-clock time now at a place with this UTC offset (the server itself may run in UTC)."""
    try:
        offset = float(timezone_offset_hours) if timezone_offset_hours is not None else 5.5
    except (TypeError, ValueError):
        offset = 5.5
    return (datetime.now(timezone.utc) + timedelta(hours=offset)).replace(tzinfo=None)


def to_float(value: Any) -> Optional[float]:
    try:
        if value in (None, ""):
            return None
        return float(value)
    except (TypeError, ValueError):
        return None
