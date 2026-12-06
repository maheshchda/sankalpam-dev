# Skills

How to work in this repo while the job is a clean Telugu and Hindi sankalpam voice.

## Run it

Backend, from `backend/`:

```powershell
.\venv\Scripts\Activate.ps1
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

Frontend, from `frontend/`:

```powershell
npm run dev
```

App: http://localhost:3000. API docs: http://localhost:8001/docs.

Copy `backend/.env.example` to `backend/.env`. The voice needs `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID`. Optional per-language ids: `ELEVENLABS_VOICE_ID_TELUGU`, `ELEVENLABS_VOICE_ID_HINDI`. Leave `ELEVENLABS_MODEL_ID` as `eleven_v4`.

## Language scope

The sankalpam picker is Telugu (`te`) and Hindi (`hi`) only. Telugu is the default when the profile language is something else. Labels live in `frontend/lib/sankalpamUiLabels.ts`. The pooja page imports that list. Do not grow the picker until that language has both a template and a voice that can speak its script.

`backendLanguageFromIso` still maps the older codes. That is for stored data, not for the picker.

## Voice

Owner: `backend/app/services/elevenlabs_tts.py`. `tts_service.text_to_speech` sends `telugu` / `te` / `hindi` / `hi` there and does not fall through to Edge-TTS, gTTS, or Google. A missing key or voice id is an error, not a quieter fallback. Other languages still use the old chain. Do not send them through this voice.

Recipe, all in that file:

| Setting | Value | Why |
| --- | --- | --- |
| Model | `eleven_v4` | Speaks Telugu and Hindi. Lock the language with `language_code` `te` or `hi`. |
| stability | 0.7 | Steady line. Lower wanders. 1.0 goes flat. |
| style | 0 | No exaggerated delivery. |
| similarity_boost | 0.8 | Stay close to the chosen voice. |
| speed | 0.9 | Measured, not dragged. |
| use_speaker_boost | true | Clearer voice. |
| apply_text_normalization | off | Leaves mantra words alone. |
| output | `mp3_44100_128` | Playback file. |

`eleven_multilingual_v2` must not be used for this. It does not speak Telugu.

Text going to the model:

- Unicode NFC. Drop zero-width characters and leftover `{{placeholders}}`.
- `।` becomes a new line. `॥` becomes a blank line. That is the pause. Eleven v4 does not honor SSML `<break>` tags, and it may speak them.
- No English stage directions (`[whisper]`, `[long pause]`, “read slowly”). They leak into the audio or make the reading theatrical.
- If the text is clearly Telugu script, speak `te` even when the request said Hindi, and the reverse for Devanagari. Mixed text keeps the requested language.

The voice id is whoever you pick in the ElevenLabs library (or a clone). Set it in `.env`. The code does not ship a voice id.

Hear it from Generic Sankalpam or a pooja page after Generate. The mp3 is under `backend/uploads/audio/` and served at `/audio/<file>`. Do not commit those files.

## Text versus voice

Changing pronunciation does not mean rewriting the mantra. Templates:

- Telugu generic sankalpam: `backend/templates/telugu/sankalpam_template_telugu.py` (the `.txt` beside it is the same text).
- Hindi pooja texts: `backend/templates/hindi/`.

Variable filling is `backend/app/services/template_service.py` and `backend/app/services/divineapi_service.py` (`generate_sankalpam`). Place phrases are `continent_dweepa_varsha.py`.

## Leave alone unless asked

- RSVP, invites, admin, panchang ticker, calendar, and Railway config.
- `.env`, `credentials.json`, and generated mp3s.
- Secrets inside markdown. Name the variable, not the value.

## Check a voice change

From `backend/`, with the venv active: `python test_tts_voice.py`. That always checks preparation. It writes two short mp3s only when the API key and a voice id are set.

1. `prepare_sankalpam_for_speech` on the Telugu template: no dandas left, no `{{`, Telugu lines intact.
2. A Devanagari sample is classified `hi`. A Telugu sample is classified `te`.
3. With a key and voice id set, generate one short Telugu line and one short Hindi line and listen. The reading should be even, with a breath at each line and a longer pause where a double danda was. It should not switch into English.
