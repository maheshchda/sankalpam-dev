'use client'

import { ToastContainer, cssTransition } from 'react-toastify'

// Fade and rise a little (classes in globals.css), instead of react-toastify's default bounce
const Gentle = cssTransition({ enter: 'toast-in', exit: 'toast-out', collapseDuration: 220 })

export default function ToastProvider() {
  return <ToastContainer position="top-right" autoClose={3000} transition={Gentle} />
}
