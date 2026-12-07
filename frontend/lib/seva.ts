/**
 * Our seva (owner, 7 Dec 2026): the work donations will pay for, and what we have done.
 *
 * Nothing here may be made up (RULEBOOK Sections 3 and 11). Until a seva has really happened,
 * leave `done` out and the card says "Starting soon". When it happens, fill in `done` with the
 * real numbers, and put a real photo in `photo` (graphics/INBOX -> public/images/seva/...webp).
 *
 * Until then a card may show a made-up photo (ChatGPT, owner 8 Dec 2026: "bilkul jo real lage") in
 * `samplePhoto`. It always carries a "Sample image" label, so nobody takes it for our own seva
 * (RULEBOOK Section 11). Never put a made-up picture in `photo`.
 */

export type SevaArt = 'anna' | 'swachhta' | 'satsang'

export interface SevaItem {
  id: string
  title: string
  /** short name in the tradition's own words */
  name: string
  text: string
  /** drawing shown until there is a photo */
  art: SevaArt
  /** a real photo of our own seva, e.g. '/images/seva/anna-seva-haridwar-2027.webp' */
  photo?: string
  /** a made-up photo that shows what this seva looks like, shown with a "Sample image" label */
  samplePhoto?: string
  /** what was really done, e.g. { figure: '1,250', unit: 'meals served', where: 'Haridwar', when: 'March 2027' } */
  done?: { figure: string; unit: string; where?: string; when?: string }
}

export const SEVA: SevaItem[] = [
  {
    id: 'anna',
    title: 'Feeding people',
    name: 'Anna Seva',
    text: 'Fresh, hot meals for people in need, served with respect at temples, ghats and on the street.',
    art: 'anna',
    // ChatGPT picture (owner, 8 Dec 2026), shown with a "Sample image" label until we have our own photo
    samplePhoto: '/images/seva/seva-anna-sample.webp',
  },
  {
    id: 'swachhta',
    title: 'Cleanliness drives',
    name: 'Swachhta Abhiyan',
    text: 'Cleaning ghats, temples and streets together, and keeping plastic and waste out of our rivers.',
    art: 'swachhta',
    samplePhoto: '/images/seva/seva-swachhta-sample.webp',
  },
  {
    id: 'satsang',
    title: 'Learn and find peace',
    name: 'Satsang',
    text: 'Free sessions on mantra, meditation and the meaning of our traditions, for better daily habits and a calmer mind.',
    art: 'satsang',
    samplePhoto: '/images/seva/seva-satsang-sample.webp',
  },
]
