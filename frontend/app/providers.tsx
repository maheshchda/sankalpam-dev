'use client'

import { MotionConfig } from 'framer-motion'
import { AuthProvider } from '@/lib/auth'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    // Animations made with framer-motion follow the phone's "reduce motion" setting
    <MotionConfig reducedMotion="user">
      <AuthProvider>{children}</AuthProvider>
    </MotionConfig>
  )
}
