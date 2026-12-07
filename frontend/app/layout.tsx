import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display, Noto_Sans_Devanagari, Noto_Sans_Telugu } from 'next/font/google'
import './globals.css'
import 'react-toastify/dist/ReactToastify.css'
import { Providers } from './providers'
import ToastProvider from '../components/ToastProvider'
import ExtensionCompatibility from '../components/ExtensionCompatibility'
import PanchangTickerShell from '../components/PanchangTickerShell'

// Body text: Inter. Headings and the logo: Playfair Display (a calm, classic serif).
// Hindi and Telugu letters come from Noto; those files load only on pages that show those letters.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['500', '600', '700'],
  display: 'swap',
})
const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  variable: '--font-devanagari',
  display: 'swap',
  preload: false,
})
const notoTelugu = Noto_Sans_Telugu({
  subsets: ['telugu'],
  variable: '--font-telugu',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  title: 'Pooja Sankalpam',
  description: 'Comprehensive pooja management with personalized sankalpam generation',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${playfair.variable} ${notoDevanagari.variable} ${notoTelugu.variable} font-sans`}
      >
        <Providers>
          <ExtensionCompatibility />
          <PanchangTickerShell />
          {children}
          <ToastProvider />
        </Providers>
      </body>
    </html>
  )
}
