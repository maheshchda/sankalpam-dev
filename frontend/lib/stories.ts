/**
 * Stories with a big picture first and the words after (owner, 7 Dec 2026: "pehle photo lagi
 * hogi, phir uske baare mein likha hoga, jaise Ganga maa ke baare mein"). English for now;
 * other languages come later through the language option (RULEBOOK Section 5).
 * Every story names its source (Section 3). Draft: a pandit should read it once.
 */

export type StoryArt = 'ganga'

export interface Story {
  id: string
  eyebrow: string
  title: string
  /** drawing shown until there is a photo */
  art: StoryArt
  /** a photo the owner chose, e.g. '/images/stories/ganga-haridwar.webp' */
  photo?: string
  /** what the photo shows, for people who cannot see it */
  photoAlt?: string
  /**
   * a made-up photo (ChatGPT, owner 8 Dec 2026: "bilkul jo real lage"), shown with a "Sample image"
   * label until the owner chooses a real photo for `photo`
   */
  samplePhoto?: string
  paragraphs: string[]
  facts: { label: string; value: string }[]
  source: string
}

export const STORIES: Story[] = [
  {
    id: 'ganga',
    eyebrow: 'Know our heritage',
    title: 'Maa Ganga',
    art: 'ganga',
    // ChatGPT picture (owner, 8 Dec 2026), shown with a "Sample image" label
    samplePhoto: '/images/stories/story-ganga-ghat-sample.webp',
    paragraphs: [
      'For crores of people, Ganga is not just a river but a mother: Maa Ganga. She begins as the Bhagirathi at Gaumukh, at the foot of the Gangotri glacier in Uttarakhand, and takes the name Ganga at Devprayag, where the Bhagirathi meets the Alaknanda.',
      'The Ramayana tells how King Bhagiratha did long tapasya to bring her down from the heavens, so that the souls of his ancestors could be freed. Her fall was so strong that Lord Shiva caught her in his matted hair and let her flow gently onto the earth. Ganga Dussehra celebrates the day she came down.',
      'On her way to the sea she passes Rishikesh, Haridwar, Prayagraj, where she meets the Yamuna at the Triveni Sangam, and Varanasi. Every evening, lamps are offered to her in the Ganga Aarti at Har Ki Pauri in Haridwar and at Dashashwamedh Ghat in Varanasi.',
      'Keeping her clean is seva too. Please never throw plastic or waste into the river.',
    ],
    facts: [
      { label: 'Begins at', value: 'Gaumukh, Gangotri glacier, Uttarakhand' },
      { label: 'Length', value: 'About 2,525 km' },
      { label: 'Flows through', value: 'Uttarakhand, Uttar Pradesh, Bihar, Jharkhand and West Bengal' },
      { label: 'Meets the sea', value: 'Bay of Bengal' },
      { label: 'Festival', value: 'Ganga Dussehra, Jyeshtha Shukla Dashami' },
      { label: 'National river', value: 'Since 2008' },
    ],
    source: 'Story: Valmiki Ramayana, Bala Kanda. Facts: National Mission for Clean Ganga, Government of India.',
  },
]
