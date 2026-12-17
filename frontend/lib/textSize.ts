/**
 * Bigger text for the whole site (RULEBOOK Section 7: elderly people use the site too).
 * The choice is kept in this browser only. The page scales because Tailwind sizes are in rem,
 * and the html font-size is set from data-text-size (see globals.css).
 */

export type TextSize = 'normal' | 'large' | 'xlarge'

export const TEXT_SIZES: { value: TextSize; label: string; sample: string }[] = [
  { value: 'normal', label: 'Normal', sample: 'text-base' },
  { value: 'large', label: 'Large', sample: 'text-lg' },
  { value: 'xlarge', label: 'Extra large', sample: 'text-xl' },
]

export const TEXT_SIZE_KEY = 'sankalpam:text-size'

function isTextSize(v: unknown): v is TextSize {
  return v === 'normal' || v === 'large' || v === 'xlarge'
}

export function getTextSize(): TextSize {
  if (typeof window === 'undefined') return 'normal'
  try {
    const v = window.localStorage.getItem(TEXT_SIZE_KEY)
    return isTextSize(v) ? v : 'normal'
  } catch {
    return 'normal'
  }
}

export function applyTextSize(size: TextSize) {
  if (typeof document === 'undefined') return
  if (size === 'normal') document.documentElement.removeAttribute('data-text-size')
  else document.documentElement.setAttribute('data-text-size', size)
}

export function setTextSize(size: TextSize) {
  try {
    if (size === 'normal') window.localStorage.removeItem(TEXT_SIZE_KEY)
    else window.localStorage.setItem(TEXT_SIZE_KEY, size)
  } catch {
    // Private mode or storage full: the size still applies until the page is reloaded
  }
  applyTextSize(size)
}

/**
 * Runs in <head> before the page paints, so a saved size never "jumps" after loading.
 * Kept tiny and self-contained on purpose.
 */
export const TEXT_SIZE_BOOT_SCRIPT = `try{var s=localStorage.getItem('${TEXT_SIZE_KEY}');if(s==='large'||s==='xlarge')document.documentElement.setAttribute('data-text-size',s)}catch(e){}`
