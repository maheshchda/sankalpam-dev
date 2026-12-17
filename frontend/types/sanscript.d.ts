// The sanscript package ships no types; lib/sanscript.ts gives it its own types.
// Without this, `next build` stops at the type check (TS7016).
declare module 'sanscript'
