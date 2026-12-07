/** Languages a person can pick for their poojas and sankalpam (saved as preferred_language). */
export const PROFILE_LANGUAGES = [
  { value: 'hindi', label: 'Hindi' },
  { value: 'telugu', label: 'Telugu' },
  { value: 'tamil', label: 'Tamil' },
  { value: 'kannada', label: 'Kannada' },
  { value: 'malayalam', label: 'Malayalam' },
  { value: 'sanskrit', label: 'Sanskrit' },
  { value: 'english', label: 'English' },
  { value: 'marathi', label: 'Marathi' },
  { value: 'gujarati', label: 'Gujarati' },
  { value: 'bengali', label: 'Bengali' },
  { value: 'oriya', label: 'Oriya' },
  { value: 'punjabi', label: 'Punjabi' },
]

export function languageLabel(value?: string | null): string {
  if (!value) return ''
  const v = value.toLowerCase()
  return PROFILE_LANGUAGES.find((l) => l.value === v)?.label || value
}
