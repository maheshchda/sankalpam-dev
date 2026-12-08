from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from pathlib import Path
from typing import Optional

from app.database import get_db
from app.models import User, PoojaSession, FamilyMember, Language
from app.schemas import SankalpamRequest, SankalpamResponse, SankalpamAudioRequest, SankalpamAudioResponse
from app.dependencies import get_current_active_user
from app.config import settings
from app.services.location_service import get_nearby_geographical_features
from app.services.divineapi_service import generate_sankalpam
from app.services.tts_service import text_to_speech
from app.services.sankalpa_family_builder import filter_family_participants, profile_ready_for_sankalpa
from app.services.sankalpa_text import speech_text_for

router = APIRouter()


def _resolve_language(language_code: Optional[str], user: User) -> tuple:
    """(value, code) for the sankalpam: the request's language first, then the profile, then Sanskrit."""
    if language_code and language_code.strip():
        try:
            lang_enum = Language.from_code(language_code.strip())
            return lang_enum.value, lang_enum.code
        except (ValueError, KeyError):
            pass
    pref = getattr(user, "preferred_language", None)
    if pref is not None:
        return pref.value, pref.code
    return "sanskrit", "sa"


def _names_kept_as_typed(user: User, family_members) -> list:
    """People's names an English sankalpam shows as typed: the voice needs them, to write them in Devanagari."""
    names = [f"{user.first_name or ''} {user.last_name or ''}".strip()]
    names += [m.name for m in family_members or [] if m.name]
    return [n for n in names if n and n.strip()]


async def _make_audio_url(
    text: str,
    lang_value: str,
    lang_code: Optional[str] = None,
    keep_names: Optional[list] = None,
    city: Optional[str] = None,
) -> Optional[str]:
    """Text-to-speech for a sankalpam; None (and a log line) if it fails, so the text still works."""
    test_file = (settings.sankalpam_test_audio or "").strip()
    if test_file:
        # Local testing: a ready-made file (see config.py) instead of a voice
        test_path = Path(settings.audio_storage_path) / Path(test_file).name
        if test_path.is_file():
            print(f"[Sankalpam] Test audio instead of TTS: {test_path.name}")
            return f"/audio/{test_path.name}"
        print(f"[Sankalpam] Test audio not found, using TTS: {test_path.name}")
    try:
        # English and some scripts are read by the Sanskrit voice, from Devanagari
        speech_text, voice_language = speech_text_for(text, lang_code, keep_names or [], city)
        audio_path = await text_to_speech(
            text=speech_text,
            language=voice_language or lang_value,
            slow=False,
        )
        if audio_path:
            return f"/audio/{Path(audio_path).name}"
    except Exception as e:
        print(f"[Sankalpam] TTS failed (audio will be unavailable): {e}")
    return None


@router.post("/generate", response_model=SankalpamResponse)
async def generate_sankalpam_for_pooja(
    request: SankalpamRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Ensure we have the latest user profile (including preferred_language) from the DB
    db.refresh(current_user)

    # Verify session exists and load pooja for name (Telugu template uses pooja_name)
    session = db.query(PoojaSession).filter(
        PoojaSession.id == request.session_id,
        PoojaSession.user_id == current_user.id
    ).options(joinedload(PoojaSession.pooja)).first()
    
    if not session:
        raise HTTPException(
            status_code=404,
            detail="Pooja session not found"
        )
    pooja_name = session.pooja.name if session.pooja else None
    
    # Get nearby geographical features (river, mountain, sea, ocean)
    geo_features = await get_nearby_geographical_features(
        lat=request.latitude,
        lon=request.longitude,
        city=request.location_city,
        state=request.location_state,
        country=request.location_country,
    )

    nearby_river = geo_features.get("river") or (
        "Ganga" if request.location_country.lower() == "india" else "Sacred River"
    )
    
    all_family = db.query(FamilyMember).filter(
        FamilyMember.user_id == current_user.id
    ).all()
    family_members = filter_family_participants(all_family, request.participant_member_ids)

    # Language: request (pooja page dropdown) overrides user profile
    lang_value, lang_code = _resolve_language(request.language_code, current_user)
    force_telugu = lang_code == "te"

    sankalpam_text, highlight_names = await generate_sankalpam(
        user=current_user,
        family_members=family_members,
        location_city=request.location_city,
        location_state=request.location_state,
        location_country=request.location_country,
        nearby_river=nearby_river,
        language=lang_value,
        language_code=lang_code,
        pooja_name=pooja_name,
        nearby_mountain=geo_features.get("mountain"),
        nearby_sea=geo_features.get("sea"),
        nearby_ocean=geo_features.get("ocean"),
        primary_geographical_feature=geo_features.get("primary_feature"),
        latitude=request.latitude,
        longitude=request.longitude,
        timezone_offset_hours=request.timezone_offset_hours,
        force_telugu=force_telugu,
        sankalpa_intent=request.sankalpa_intent,
        override_gotram=request.override_gotram,
        override_birth_nakshatra=request.override_birth_nakshatra,
    )

    # If user selected Telugu but got Sanskrit/Hindi (e.g. Divine API returned wrong language), retry with force_telugu
    def is_sanskrit_or_hindi(t: str) -> bool:
        if not t:
            return False
        return (
            any("\u0900" <= c <= "\u097f" for c in t)
            or "ॐ" in t
            or "[पूजा का नाम यहाँ]" in t
        )
    if lang_code == "te" and sankalpam_text and is_sanskrit_or_hindi(sankalpam_text):
        sankalpam_text, highlight_names = await generate_sankalpam(
            user=current_user,
            family_members=family_members,
            location_city=request.location_city,
            location_state=request.location_state,
            location_country=request.location_country,
            nearby_river=nearby_river,
            language="telugu",
            language_code="te",
            pooja_name=pooja_name,
            nearby_mountain=geo_features.get("mountain"),
            nearby_sea=geo_features.get("sea"),
            nearby_ocean=geo_features.get("ocean"),
            primary_geographical_feature=geo_features.get("primary_feature"),
            latitude=request.latitude,
            longitude=request.longitude,
            timezone_offset_hours=request.timezone_offset_hours,
            force_telugu=True,
            sankalpa_intent=request.sankalpa_intent,
            override_gotram=request.override_gotram,
            override_birth_nakshatra=request.override_birth_nakshatra,
        )

    # Update session with sankalpam data
    session.nearby_river = nearby_river
    session.sankalpam_text = sankalpam_text
    session.status = "ready"

    # Generate audio (TTS) so playback is hearable; skip on failure so text still works.
    # With with_audio=False the caller asks for it afterwards (POST /session/{id}/audio).
    sankalpam_audio_url = None
    if request.with_audio:
        sankalpam_audio_url = await _make_audio_url(
            sankalpam_text,
            lang_value,
            lang_code,
            _names_kept_as_typed(current_user, family_members),
            request.location_city,
        )
    # Never keep audio of an older text for this session
    session.sankalpam_audio_url = sankalpam_audio_url

    db.commit()

    return SankalpamResponse(
        sankalpam_text=sankalpam_text,
        nearby_river=nearby_river,
        session_id=session.id,
        sankalpam_audio_url=sankalpam_audio_url,
        profile_ready=profile_ready_for_sankalpa(current_user),
        highlight_names=highlight_names or [],
    )


@router.post("/session/{session_id}/audio", response_model=SankalpamAudioResponse)
async def generate_sankalpam_audio(
    session_id: int,
    request: SankalpamAudioRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Make the audio for a sankalpam whose text was made with with_audio=False."""
    session = db.query(PoojaSession).filter(
        PoojaSession.id == session_id,
        PoojaSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Pooja session not found")
    if not session.sankalpam_text:
        raise HTTPException(status_code=400, detail="Sankalpam text has not been made yet")
    if session.sankalpam_audio_url:
        return SankalpamAudioResponse(session_id=session.id, sankalpam_audio_url=session.sankalpam_audio_url)

    lang_value, lang_code = _resolve_language(request.language_code, current_user)
    text = session.sankalpam_text
    family = db.query(FamilyMember).filter(FamilyMember.user_id == current_user.id).all()
    sankalpam_audio_url = await _make_audio_url(
        text, lang_value, lang_code, _names_kept_as_typed(current_user, family), session.location_city
    )

    # Save it only if the text was not replaced while the audio was being made
    db.refresh(session)
    if sankalpam_audio_url and session.sankalpam_text == text:
        session.sankalpam_audio_url = sankalpam_audio_url
        db.commit()
    return SankalpamAudioResponse(session_id=session.id, sankalpam_audio_url=sankalpam_audio_url)
