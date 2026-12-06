# Pooja Sankalpam

Web app for a personalized Vedic sankalpam, and for hosting a home pooja with family. The public site the deploy targets is poojasankalp.org. The GitHub repo is `maheshchda/sankalpam-dev`.

A signed-in person keeps a family tree (name, gotram, nakshatra, rashi, marriage, living or deceased), picks a place and a date, and the app fills a sankalpam from that. It can speak the result, show a daily panchangam, list poojas on a calendar, and send email invites with RSVP. Guests who attend are named in the recitation with nakshatra and gotram.

## Current focus

Telugu and Hindi only, and a clean spoken sankalpam.

The voice is ElevenLabs `eleven_v4` (`backend/app/services/elevenlabs_tts.py`). `eleven_multilingual_v2` is not used: it speaks Hindi and Tamil, not Telugu, and it rejects `language_code`. The reading is steady on purpose (stability 0.7, style 0, speed 0.9). Pauses come from line breaks, not SSML. Text normalization is off so mantra words stay as written.

The sankalpam language picker on `/sankalpam` and the pooja flow offers Telugu and Hindi. Telugu is the default. The generic sankalpam body that is filled in today is the Telugu template. Hindi Ganesh and Lakshmi pooja templates exist under `backend/templates/hindi/`. Other language folders are placeholders.

## Stack

- Frontend: Next.js (App Router), React, Tailwind. Dev server on port 3000.
- Backend: FastAPI, SQLAlchemy, Alembic. Dev server on port 8001. API docs at `/docs`.
- Database: PostgreSQL. Production uses Supabase through the IPv4 session pooler, because Railway cannot reach Supabase over IPv6.
- Hosting: Railway. Frontend and backend are separate services.
- Panchang: Swiss Ephemeris first, Divine API as fallback (`PANCHANG_SOURCE=auto`).
- Place names inside the sankalpam (dvipa, varsha, nearby river or ocean): GeoNames plus `backend/app/services/continent_dweepa_varsha.py`.
- Email and SMS: Brevo.
- Auth: JWT. Phone check is an SMS OTP.

## What a session does

1. Register or log in, then fill profile and family.
2. Open Generic Sankalpam or a pooja page. Choose Telugu or Hindi, place, and date.
3. The backend fills the template (gotram, nakshatra, tithi, place, family, intent) and writes an mp3.
4. The page plays that mp3. Playback also lives at `/playback`.

## Repo map

| Path | What it is |
| --- | --- |
| `frontend/app/sankalpam/page.tsx` | Generic sankalpam form and player |
| `frontend/app/pooja/PoojaPageContent.tsx` | Pooja sankalpam, same language picker |
| `frontend/lib/sankalpamUiLabels.ts` | Telugu and Hindi language list, and on-screen labels |
| `backend/app/routers/templates.py` | `POST /api/templates/generate` — fill template, then speak |
| `backend/app/routers/sankalpam.py` | Pooja sankalpam text and audio |
| `backend/templates/telugu/` | Telugu sankalpam and Ganesh / Lakshmi texts |
| `backend/templates/hindi/` | Hindi Ganesh and Lakshmi texts |
| `backend/app/services/elevenlabs_tts.py` | The voice |
| `backend/app/services/tts_service.py` | Sends Telugu and Hindi only to ElevenLabs |
| `backend/.env` | Local secrets. Never commit. Copy from `.env.example`. |

## History in one pass

The first git commit (8 February 2026) was already a full local app, plus a pile of notes from getting Postgres, login, and static files working. Almost all later commits are 5–16 March 2026: Railway and Supabase, family tree, invites and RSVP, panchang ticker, calendar, and the sacred-theme UI. From 31 March to 12 April 2026 the branch `2026-03-31-tdl8` added the geography phrases for the sankalpam. That branch is 13 commits ahead of `main` and was the last work before this restart. `main` stops on 27 March 2026.

About Sankalpam, About Us, and `README.md` are still placeholders. This file, `skills.md`, and `claud.md` are the project notes to use instead.

## Parked

Tamil, Kannada, Malayalam, Sanskrit-as-its-own-voice, English, and the other language folders. The database enum still lists them. Do not put them back on the sankalpam picker unless the voice and a real template exist for that language.
