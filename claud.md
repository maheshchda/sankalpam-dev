# Claude

Project guide for anyone changing sankalpam-dev. Read `project.md` for what the app is, and `skills.md` for how to run it and how the voice is supposed to sound. Do not treat `README.md` as the source of truth. It is still a one-line placeholder.

## Goal

A clean, even Sankalpam voice in Telugu and Hindi, using ElevenLabs `eleven_v4`.

Telugu is the language with a full generic sankalpam. Hindi is the second language. Do not add Tamil, Kannada, Sanskrit-as-a-separate-voice, English, or the other picker entries while this is the job.

## Rules for the voice

- Speak Telugu and Hindi only through `backend/app/services/elevenlabs_tts.py`.
- Model is `eleven_v4` with `language_code` `te` or `hi`. Do not switch back to `eleven_multilingual_v2`. That model cannot speak Telugu.
- Keep the recitation settings in that file (stability 0.7, style 0, speed 0.9, normalization off) unless a listening test shows a specific one should move.
- Pause with line breaks, as `prepare_sankalpam_for_speech` does. Do not insert SSML break tags or English audio tags.
- If ElevenLabs is not configured, fail with a clear error. Do not fall back to Edge-TTS or gTTS for these two languages.
- Match the voice to the script of the text when the request language and the script disagree.
- Do not put API keys, voice ids, or generated audio into git.

## Where to edit

| Change | File |
| --- | --- |
| How it speaks | `backend/app/services/elevenlabs_tts.py` |
| Which engine Telugu and Hindi use | `backend/app/services/tts_service.py` |
| Keys and voice ids | `backend/.env` (names are in `backend/.env.example` and `backend/app/config.py`) |
| Language picker | `frontend/lib/sankalpamUiLabels.ts` |
| Telugu wording | `backend/templates/telugu/` |
| Hindi wording | `backend/templates/hindi/` |

Generate paths that call the voice: `POST /api/templates/generate` and the pooja sankalpam route in `backend/app/routers/sankalpam.py`.

## When you are unsure

Listen to a short sample before changing stability, speed, or the pause rules. A setting that looks tidier in code can make the reading choppy or flat. If the user asks for another language, say what is missing (template text and a model that speaks that script) and wait before building it.
