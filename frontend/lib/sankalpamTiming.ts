/**
 * Which sankalpam line is being heard, for the highlight that follows the audio.
 *
 * Audio in the ElevenLabs voice is made line by line, and the backend keeps where each line
 * starts in a file next to it (savedLineStarts). Those times are exact, so they come first.
 *
 * Other audio is one file with no timings in it, so each line gets a share of the
 * audio's length by how long it takes to say: 1 for a short syllable, 2 for a long one (the
 * count audio/make-line-timings.py uses for mantras), plus a little for the pause after it.
 * The line is then read off the audio's own position, so pausing, seeking and a slow start
 * never leave the highlight behind.
 *
 * Checked on 8 Dec 2026 against where each line really starts in two Hindi sankalpam files:
 * an ElevenLabs voice with almost no pause between lines (off by 0.7 s on average) and the
 * Edge voice with about a second after each line (1.3 s). The old timer, which gave every
 * line the same time and lit each one a line late, was off by 5 to 6 s, at worst 12 s.
 */

/** Syllables' worth of pause after each line: the middle between the two voices above */
const LINE_PAUSE = 0.5

/** Light a line up this much before it is heard, so the eye is there when the voice is */
const LEAD_SECONDS = 0.2

// The Indian scripts from Devanagari to Malayalam share one layout: the same letter sits at
// the same place in each 128-character block.
const INDIC_FIRST = 0x0900
const INDIC_LAST = 0x0dff
const OM = 0x0950
const NUKTA = 0x3c
const VIRAMA = 0x4d
const SHORT_SIGNS = new Set([0x3f, 0x41, 0x43, 0x46, 0x4a, 0x62]) // ि ु ृ ॆ ॊ ॢ
const LONG_SIGNS = new Set([0x3e, 0x40, 0x42, 0x44, 0x45, 0x47, 0x48, 0x49, 0x4b, 0x4c]) // ा ी ू ॄ ॅ े ै ॉ ो ौ
const SHORT_VOWELS = new Set([0x05, 0x07, 0x09, 0x0b, 0x0c, 0x0e, 0x12]) // अ इ उ ऋ ऌ ऎ ऒ
const LONG_VOWELS = new Set([0x06, 0x08, 0x0a, 0x0d, 0x0f, 0x10, 0x11, 0x13, 0x14, 0x60]) // आ ई ऊ ऍ ए ऐ ऑ ओ औ ॠ
const MAKES_LONG = new Set([0x02, 0x03]) // ं ः
const PAUSE_MARKS = new Set([',', ';', '।', '॥'])
const NOT_LETTERS = /[\s\d.,;:!?'"()|।॥-]/

// Roman letters (English sankalpam, in IAST)
const LATIN_SHORT = new Set(['a', 'i', 'u', 'ṛ', 'ḷ'])
const LATIN_LONG = new Set(['ā', 'ī', 'ū', 'ṝ', 'ḹ', 'e', 'o'])
const LATIN_LONG_MARKS = new Set(['ṃ', 'ḥ', 'ṁ'])

function indicOffset(ch: string): number | null {
  const code = ch.codePointAt(0) ?? 0
  if (code < INDIC_FIRST || code > INDIC_LAST) return null
  return (code - INDIC_FIRST) % 0x80
}

function isConsonant(offset: number): boolean {
  return (offset >= 0x15 && offset <= 0x39) || (offset >= 0x58 && offset <= 0x5f)
}

/** About how long a line takes to say, in short syllables (at least 1) */
export function lineLength(line: string): number {
  const chars = Array.from(line.trim().replace(/[।॥|\d०-९\s]+$/, '').toLowerCase())
  let total = 0
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const offset = indicOffset(ch)
    if (offset !== null) {
      if ((ch.codePointAt(0) ?? 0) === OM) {
        total += 3
        continue
      }
      if (isConsonant(offset)) {
        let j = i + 1
        if (j < chars.length && indicOffset(chars[j]) === NUKTA) j++
        const next = j < chars.length ? indicOffset(chars[j]) : null
        if (next === VIRAMA) continue // half a letter: no syllable of its own
        total += next !== null && LONG_SIGNS.has(next) ? 2 : 1
      } else if (SHORT_VOWELS.has(offset)) {
        total += 1
      } else if (LONG_VOWELS.has(offset)) {
        total += 2
      } else if (MAKES_LONG.has(offset)) {
        total += 1
      } else if (SHORT_SIGNS.has(offset) || LONG_SIGNS.has(offset)) {
        // counted with its letter
      } else if (PAUSE_MARKS.has(ch)) {
        total += 2
      }
    } else if (LATIN_SHORT.has(ch) || LATIN_LONG.has(ch)) {
      const next = chars[i + 1]
      if (ch === 'a' && (next === 'i' || next === 'u')) {
        total += 2 // ai, au
        i++
      } else {
        total += LATIN_LONG.has(ch) ? 2 : 1
      }
    } else if (LATIN_LONG_MARKS.has(ch)) {
      total += 1
    } else if (PAUSE_MARKS.has(ch)) {
      total += 2
    }
  }
  if (total === 0) {
    // A script the count does not know: go by the number of letters
    total = chars.filter((c) => !NOT_LETTERS.test(c)).length / 2
  }
  return Math.max(total, 1)
}

/** When each line starts, in seconds, for audio of this length */
export function lineStartTimes(lines: string[], duration: number): number[] {
  if (!(duration > 0) || !Number.isFinite(duration) || lines.length === 0) return []
  const weights = lines.map((line) => lineLength(line) + LINE_PAUSE)
  const total = weights.reduce((a, b) => a + b, 0)
  const starts: number[] = []
  let before = 0
  for (const weight of weights) {
    starts.push((before / total) * duration)
    before += weight
  }
  return starts
}

/**
 * When each line really starts, for audio the backend made line by line (an "el-....mp3" with
 * an "el-....json" beside it); null for other audio, or when the times do not fit these lines.
 */
export async function savedLineStarts(audioUrl: string, lineCount: number): Promise<number[] | null> {
  const timesUrl = audioUrl.replace(/(\/el-[0-9a-f]+)\.mp3$/, '$1.json')
  if (timesUrl === audioUrl) return null
  try {
    const res = await fetch(timesUrl)
    if (!res.ok) return null
    const starts: unknown = (await res.json())?.line_starts
    if (!Array.isArray(starts) || starts.length !== lineCount) return null
    if (!starts.every((s) => typeof s === 'number' && Number.isFinite(s))) return null
    return starts as number[]
  } catch {
    return null
  }
}

/** The line being heard at this moment of the audio */
export function lineAtTime(starts: number[], seconds: number): number {
  const t = seconds + LEAD_SECONDS
  let line = 0
  while (line + 1 < starts.length && starts[line + 1] <= t) line++
  return line
}
