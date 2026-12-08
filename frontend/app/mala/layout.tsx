import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Jap Mala · Pooja Sankalpam',
  description: 'A digital rudraksha mala: tap once for each mantra, or press Start jap and the chosen mantra plays bead by bead, with bells.',
}

export default function MalaLayout({ children }: { children: React.ReactNode }) {
  return children
}
