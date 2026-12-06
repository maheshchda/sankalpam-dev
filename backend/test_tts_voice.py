"""
Check the Telugu and Hindi Sankalpam voice.

Always checks how text is prepared for speech.
Speaks two short lines only when ELEVENLABS_API_KEY and a voice id are set.
"""
import asyncio
from pathlib import Path

from app.config import settings
from app.services.elevenlabs_tts import (
    language_iso_for_text,
    prepare_sankalpam_for_speech,
    text_to_speech_elevenlabs,
)

TELUGU_LINE = "ఓం శ్రీమహాగణపతయే నమః ॥\nశుభం భవతు ॥"
HINDI_LINE = "ॐ श्री गणेशाय नमः ॥\nशुभं भवतु ॥"


def check_preparation() -> None:
    template = Path("templates/telugu/sankalpam_template_telugu.txt").read_text(encoding="utf-8")
    spoken = prepare_sankalpam_for_speech(template)
    if "।" in spoken or "॥" in spoken or "{{" in spoken:
        raise SystemExit("Telugu template still has dandas or placeholders after preparation.")
    if language_iso_for_text(spoken, "hindi") != "te":
        raise SystemExit("Telugu template was not classified as Telugu.")
    hindi = prepare_sankalpam_for_speech(HINDI_LINE)
    if language_iso_for_text(hindi, "telugu") != "hi":
        raise SystemExit("Hindi line was not classified as Hindi.")
    print("Text preparation looks right.")
    print("--- Telugu opening ---")
    print("\n".join(spoken.splitlines()[:6]))


async def speak_samples() -> None:
    key = (settings.elevenlabs_api_key or "").strip()
    voice = (settings.elevenlabs_voice_id or settings.elevenlabs_voice_id_telugu or "").strip()
    if not key or not voice:
        print("Skipping live audio. Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in backend/.env.")
        return

    te_path = await text_to_speech_elevenlabs(
        text=TELUGU_LINE,
        language="telugu",
        output_path="uploads/audio/sankalpam-voice-te-sample.mp3",
    )
    hi_path = await text_to_speech_elevenlabs(
        text=HINDI_LINE,
        language="hindi",
        output_path="uploads/audio/sankalpam-voice-hi-sample.mp3",
    )
    print(f"Telugu sample: {te_path}")
    print(f"Hindi sample: {hi_path}")


if __name__ == "__main__":
    check_preparation()
    asyncio.run(speak_samples())
