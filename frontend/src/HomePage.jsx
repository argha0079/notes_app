import { Link } from 'react-router-dom'

function Brand() {
  return (
    <Link to="/home" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-100">
      <span className="grid size-8 place-items-center rounded-lg bg-lime-200 text-[#171914]">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M7 3.75h7.5L19 8.3v11.95H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
          <path d="M14 4v5h5M8.5 13h7M8.5 16.5h7" />
        </svg>
      </span>
      stillnote
    </Link>
  )
}

function LandingNote({ label, title, text, className = '' }) {
  return (
    <article className={`rounded-2xl border border-white/[0.09] bg-[#191c19]/90 p-5 shadow-2xl shadow-black/20 backdrop-blur ${className}`}>
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-lime-200/60">{label}</p>
      <h2 className="mt-3 text-sm font-medium text-zinc-100">{title}</h2>
      <p className="mt-2 whitespace-pre-line text-xs leading-5 text-zinc-500">{text}</p>
    </article>
  )
}

function HomePage({ session, isLoading }) {
  const primaryPath = session ? '/notes' : '/register'

  return (
    <main className="min-h-screen overflow-hidden bg-[#111312] text-zinc-200">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Brand />
        <nav className="flex items-center gap-3">
          {!isLoading && session ? (
            <Link
              to="/notes"
              className="rounded-lg bg-lime-200 px-4 py-2.5 text-xs font-medium text-[#1b1d17] transition hover:bg-lime-100"
            >
              Open your notes
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3 py-2.5 text-xs font-medium text-zinc-400 transition hover:text-zinc-100"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-lime-200 px-4 py-2.5 text-xs font-medium text-[#1b1d17] transition hover:bg-lime-100"
              >
                Create account
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="relative mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl items-center gap-16 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-12 lg:py-20">
        <div className="relative z-10 max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-lime-200/15 bg-lime-200/[0.04] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-lime-100/70">
            <span className="size-1.5 rounded-full bg-lime-200" />
            A quieter space for your thoughts
          </p>
          <h1 className="mt-7 max-w-xl text-5xl font-medium leading-[1.08] tracking-[-0.055em] text-zinc-100 sm:text-6xl lg:text-7xl">
            Make room for
            <span className="block text-lime-200">what matters.</span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-zinc-500 sm:text-base">
            Capture a thought, collect the little things, and find your focus again.
            Notes that feel as calm as a blank page.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to={primaryPath}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-lime-200 px-5 text-sm font-medium text-[#1b1d17] transition hover:bg-lime-100"
            >
              {session ? 'Open your notes' : 'Create your free account'}
              <span aria-hidden="true">→</span>
            </Link>
            {!session && !isLoading && (
              <Link
                to="/login"
                className="rounded-lg border border-white/[0.09] px-5 py-3 text-sm font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.03]"
              >
                Sign in
              </Link>
            )}
          </div>

          <div className="mt-12 flex items-center gap-3 text-xs text-zinc-600">
            <span className="flex -space-x-2">
              <span className="grid size-7 place-items-center rounded-full border-2 border-[#111312] bg-[#343d32] text-[9px] text-lime-100">01</span>
              <span className="grid size-7 place-items-center rounded-full border-2 border-[#111312] bg-[#494037] text-[9px] text-amber-100">02</span>
              <span className="grid size-7 place-items-center rounded-full border-2 border-[#111312] bg-[#3a3544] text-[9px] text-violet-100">03</span>
            </span>
            <span>For the ideas you want to keep.</span>
          </div>
        </div>

        <div className="relative mx-auto flex min-h-[390px] w-full max-w-lg items-center justify-center">
          <div aria-hidden="true" className="absolute left-1/2 top-1/2 size-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-200/[0.07] blur-[80px] sm:size-[420px]" />
          <div aria-hidden="true" className="absolute inset-8 rounded-[36px] border border-white/[0.045] sm:inset-2" />
          <LandingNote
            label="A small reminder"
            title="Leave a little room."
            text="Not everything needs to be figured out today. Start with one thing."
            className="absolute left-2 top-10 z-10 w-[65%] -rotate-6 sm:left-4 sm:top-12"
          />
          <LandingNote
            label="Collected thought"
            title="Things worth noticing"
            text={'The light at 5pm\nA good sentence\nA slower morning'}
            className="absolute bottom-9 right-1 z-20 w-[62%] rotate-3 sm:bottom-10 sm:right-2"
          />
          <span aria-hidden="true" className="absolute right-8 top-12 size-2 rounded-full bg-lime-200/70 shadow-[0_0_24px_8px_rgba(217,249,157,0.12)]" />
          <span aria-hidden="true" className="absolute bottom-16 left-7 size-1.5 rounded-full bg-amber-100/60" />
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-white/[0.06] px-5 py-5 text-[10px] text-zinc-600 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <span>stillnote — a little space to think.</span>
        <span>Simple notes, kept in your own workspace.</span>
      </footer>
    </main>
  )
}

export default HomePage
