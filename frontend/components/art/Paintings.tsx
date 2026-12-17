/* eslint-disable @next/next/no-img-element */

/**
 * Paintings the owner had ChatGPT make (7 Dec 2026), in place of the drawings in RishiArt and
 * ChakraFigure (owner: "wo ChatGPT achha banayega"). Originals: pooja-sankalpam/graphics/yoga/_originals/.
 * They are decoration, so they have an empty alt and are hidden from screen readers.
 */
export const PAINTINGS = {
  sageInChakra: { src: '/images/art/yoga-sage-in-chakra.webp', width: 800, height: 800 },
  sageSevenChakras: { src: '/images/art/yoga-sage-seven-chakras.webp', width: 960, height: 960 },
  // Owner's pick of three poses (7 Dec 2026). Cut to the figure, so it can fill the height beside the buttons.
  sadhuVrikshasana: { src: '/images/art/yoga-sadhu-vrikshasana.webp', width: 475, height: 1280 },
  // The same sadhu reading a granth (8 Dec 2026), beside today's panchang. Cut to the figure too.
  sadhuReading: { src: '/images/art/yoga-sadhu-reading.webp', width: 640, height: 786 },
  // Made from the owner's ideas (8 Dec 2026): Hanuman ji in meditation (Mantras page) and dancing in
  // bhakti (Jap Mala page). Deity images stay square (graphics/README.md).
  // v2: ChatGPT's second try (8 Dec 2026), shown larger.
  hanumanDhyana: { src: '/images/art/deity-hanuman-dhyana-v2.webp', width: 640, height: 640 },
  hanumanBhaktiDance: { src: '/images/art/deity-hanuman-bhakti-dance-v2.webp', width: 640, height: 640 },
  // Hanuman ji with folded hands (owner, 8 Dec 2026: "front banner me"). The picture ends at the
  // arms, so it always stands on the banner's bottom edge and never floats.
  hanumanPrayer: { src: '/images/art/deity-hanuman-prayer.webp', width: 768, height: 768 },
} as const

export type PaintingName = keyof typeof PAINTINGS

/**
 * Where each chakra point is in the seven-chakras painting, as a share of its height (measured
 * from the painting, 7 Dec 2026). The names beside the painting are placed at these heights.
 */
export const CHAKRA_POINT_TOP: Record<string, number> = {
  sahasrara: 3.49,
  ajna: 15.83,
  vishuddha: 31.98,
  anahata: 43.55,
  manipura: 56.96,
  svadhisthana: 63.65,
  muladhara: 75.76,
}

export function Painting({
  name,
  className = '',
  eager = false,
}: {
  name: PaintingName
  className?: string
  /** Load at once (the banner). The rest load when they come near the screen. */
  eager?: boolean
}) {
  const p = PAINTINGS[name]
  return (
    <img
      src={p.src}
      width={p.width}
      height={p.height}
      alt=""
      aria-hidden="true"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={`select-none ${className}`}
    />
  )
}
