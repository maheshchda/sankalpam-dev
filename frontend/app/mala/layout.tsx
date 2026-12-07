import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Jap Mala · Pooja Sankalpam',
  description: 'A digital rudraksha mala: tap once for each mantra, with a bell at the end of every mala.',
}

export default function MalaLayout({ children }: { children: React.ReactNode }) {
  return children
}
