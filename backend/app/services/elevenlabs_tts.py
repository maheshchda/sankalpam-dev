"""
ElevenLabs speech for Telugu and Hindi Sankalpam.

eleven_v4 is required for Telugu. eleven_multilingual_v2 speaks Hindi and Tamil,
not Telugu, and it rejects language_code. v4 does not speak SSML break tags, so
pauses come from line breaks: a danda becomes a new line, a double danda a blank line.

Voice settings stay steady on purpose. High stability, style 0, and a slightly
slower speed keep the reading clear instead of theatrical. Text normalization is
off so mantra words are not rewritten as English numbers or phrases.
"""
import os
import re
import unicodedata
import httpx
from typing import Optional
from pathlib import Path
from app.config import settings

ELEVENLABS_API_BASE = "https://api.elevenlabs.io/v1"
SANKALPAM_MODEL = "eleven_v4"
OUTPUT_FORMAT = "mp3_44100_128"

# Steady recitation. style stays 0 so the model does not exaggerate the voice.
RECITATION_SETTINGS = {
    "stability": 0.7,
    "similarity_boost": 0.8,
    "style": 0.0,
    "use_speaker_boost": True,
    "speed": 0.9,
}

_PLACEHOLDER = re.compile(r"\{\{[^}]*\}\}")
_LANGUAGE_TO_ISO = {
    "te": "te",
    "telugu": "te",
    "hi": "hi",
    "hindi": "hi",
}


def sankalpam_language_iso(language: str) -> str:
    """Return te or hi. Anything else is refused; this voice path is those two languages."""
    iso = _LANGUAGE_TO_ISO.get((language or "").strip().lower())
    if not iso:
        raise ValueError(
            f"Sankalpam voice is Telugu or Hindi only (got {language!r})."
        )
    return iso


def language_iso_for_text(text: str, requested: str) -> str:
    """
    Speak the script that is actually on the page.
    A Telugu request that still produced Devanagari is read as Hindi, and the reverse.
    Mixed text keeps the requested language.
    """
    requested_iso = sankalpam_language_iso(requested)
    telugu = sum(1 for ch in text if "\u0c00" <= ch <= "\u0c7f")
    devanagari = sum(1 for ch in text if "\u0900" <= ch <= "\u097f")
    if telugu >= 20 and telugu > devanagari * 2:
        return "te"
    if devanagari >= 20 and devanagari > telugu * 2:
        return "hi"
    return requested_iso


def prepare_sankalpam_for_speech(text: str) -> str:
    """Turn sankalpam text into short spoken lines. Does not add English stage directions."""
    cleaned = unicodedata.normalize("NFC", text or "")
    for mark in ("\u200b", "\u200c", "\u200d", "\ufeff"):
        cleaned = cleaned.replace(mark, "")
    cleaned = cleaned.replace("\r\n", "\n").replace("\r", "\n")
    cleaned = _PLACEHOLDER.sub("", cleaned)
    cleaned = cleaned.replace("॥", "\n\n").replace("।", "\n")

    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in cleaned.split("\n")]
    spoken = []
    blank = False
    for line in lines:
        if not line:
            if spoken and not blank:
                spoken.append("")
            blank = True
            continue
        spoken.append(line)
        blank = False

    prepared = "\n".join(spoken).strip()
    if not prepared:
        raise ValueError("Sankalpam text is empty after preparing it for speech.")
    return prepared


def _voice_id_for(iso: str) -> str:
    specific = (
        settings.elevenlabs_voice_id_telugu
        if iso == "te"
        else settings.elevenlabs_voice_id_hindi
    )
    voice_id = (specific or settings.elevenlabs_voice_id or "").strip()
    if not voice_id:
        raise Exception(
            "ElevenLabs voice is not configured. Set ELEVENLABS_VOICE_ID "
            "in backend/.env (or ELEVENLABS_VOICE_ID_TELUGU / ELEVENLABS_VOICE_ID_HINDI)."
        )
    return voice_id


def _model_id() -> str:
    model = (getattr(settings, "elevenlabs_model_id", "") or SANKALPAM_MODEL).strip()
    if model == "eleven_multilingual_v2":
        # That model cannot speak Telugu and rejects language_code.
        print("ElevenLabs model eleven_multilingual_v2 cannot speak Telugu. Using eleven_v4.")
        return SANKALPAM_MODEL
    return model


async def text_to_speech_elevenlabs(
    text: str,
    voice_id: Optional[str] = None,
    output_path: Optional[str] = None,
    language: str = "telugu",
    stability: Optional[float] = None,
    similarity_boost: Optional[float] = None,
    style: Optional[float] = None,
    use_speaker_boost: Optional[bool] = None,
) -> str:
    """
    Speak prepared Sankalpam text with ElevenLabs eleven_v4.

    voice_id is optional. When omitted, the Telugu or Hindi voice from settings is used.
    The stability arguments override the recitation defaults when a caller passes them.
    """
    api_key = (getattr(settings, "elevenlabs_api_key", "") or "").strip()
    if not api_key:
        raise Exception(
            "ElevenLabs API key is not configured. Set ELEVENLABS_API_KEY in backend/.env."
        )

    spoken = prepare_sankalpam_for_speech(text)
    iso = language_iso_for_text(spoken, language)
    chosen_voice = (voice_id or "").strip() or _voice_id_for(iso)
    model_id = _model_id()

    voice_settings = dict(RECITATION_SETTINGS)
    if stability is not None:
        voice_settings["stability"] = stability
    if similarity_boost is not None:
        voice_settings["similarity_boost"] = similarity_boost
    if style is not None:
        voice_settings["style"] = style
    if use_speaker_boost is not None:
        voice_settings["use_speaker_boost"] = use_speaker_boost

    if not output_path:
        audio_dir = Path(settings.audio_storage_path) if hasattr(settings, "audio_storage_path") else Path("uploads/audio")
        audio_dir.mkdir(parents=True, exist_ok=True)
        import uuid
        output_path = str(audio_dir / f"{uuid.uuid4()}.mp3")
    else:
        Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    url = f"{ELEVENLABS_API_BASE}/text-to-speech/{chosen_voice}"
    headers = {
        "Accept": "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": api_key,
    }
    payload = {
        "text": spoken,
        "model_id": model_id,
        "language_code": iso,
        "apply_text_normalization": "off",
        "voice_settings": voice_settings,
    }

    print(
        f"ElevenLabs sankalpam voice: model={model_id} language={iso} "
        f"voice={chosen_voice} chars={len(spoken)}"
    )

    try:
        async with httpx.AsyncClient(timeout=180.0) as client:
            response = await client.post(
                url,
                params={"output_format": OUTPUT_FORMAT},
                json=payload,
                headers=headers,
            )
    except httpx.TimeoutException:
        raise Exception("ElevenLabs took too long to speak this Sankalpam. Try again.")

    if response.status_code != 200:
        detail = (response.text or "").strip()
        if len(detail) > 500:
            detail = detail[:500] + "…"
        raise Exception(f"ElevenLabs API error: {response.status_code} - {detail}")

    with open(output_path, "wb") as audio_file:
        audio_file.write(response.content)

    print(f"ElevenLabs wrote {output_path}")
    return output_path


async def create_voice_clone(
    name: str,
    audio_file_path: str,
    description: Optional[str] = None
) -> str:
    """
    Create a voice clone from an audio file.
    
    Args:
        name: Name for the voice
        audio_file_path: Path to audio file (MP3, WAV, etc.)
        description: Optional description
    
    Returns:
        Voice ID of the created clone
    """
    
    if not hasattr(settings, 'elevenlabs_api_key') or not settings.elevenlabs_api_key:
        raise Exception("ElevenLabs API key not configured. Set ELEVENLABS_API_KEY in .env file.")
    
    url = f"{ELEVENLABS_API_BASE}/voices/add"
    
    headers = {
        "xi-api-key": settings.elevenlabs_api_key
    }
    
    # Read audio file
    with open(audio_file_path, "rb") as audio_file:
        files = {
            "files": (os.path.basename(audio_file_path), audio_file, "audio/mpeg")
        }
        
        data = {
            "name": name,
            "description": description or f"Custom voice for Sankalpam"
        }
        
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                response = await client.post(url, headers=headers, files=files, data=data)
                
                if response.status_code == 200:
                    result = response.json()
                    voice_id = result.get("voice_id")
                    print(f"✅ Created voice clone: {name} (ID: {voice_id})")
                    return voice_id
                else:
                    error_msg = f"ElevenLabs voice creation error: {response.status_code} - {response.text}"
                    print(f"❌ {error_msg}")
                    raise Exception(error_msg)
                    
        except httpx.TimeoutException:
            raise Exception("ElevenLabs voice creation request timed out")
        except Exception as e:
            raise Exception(f"Error creating voice clone: {str(e)}")


async def list_voices() -> list:
    """
    List all available voices (including cloned voices).
    
    Returns:
        List of voice dictionaries
    """
    
    if not hasattr(settings, 'elevenlabs_api_key') or not settings.elevenlabs_api_key:
        raise Exception("ElevenLabs API key not configured.")
    
    url = f"{ELEVENLABS_API_BASE}/voices"
    
    headers = {
        "xi-api-key": settings.elevenlabs_api_key
    }
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(url, headers=headers)
            
            if response.status_code == 200:
                result = response.json()
                return result.get("voices", [])
            else:
                raise Exception(f"Error listing voices: {response.status_code} - {response.text}")
                
    except Exception as e:
        raise Exception(f"Error calling ElevenLabs API: {str(e)}")

