import SiteHeader from '@/components/SiteHeader'

/**
 * Frame for the login, register, password and verify pages:
 * the normal site header on top (so people can always get back to Home or the
 * Pooja Calendar), and the form centred below it.
 */
export default function AuthShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="page-bg flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:py-14">
        <div className={`w-full ${wide ? 'max-w-2xl' : 'max-w-md'}`}>{children}</div>
      </main>
    </div>
  )
}
