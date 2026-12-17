export default function HomePage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <section className="w-full max-w-3xl rounded-xl border border-border bg-surface p-8 sm:p-10">
        <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
          <span className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
            DHruv OS • Kernel Foundation
          </span>
          <span className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-elevated px-2.5 py-1 font-mono text-xs text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
            Phase 0 Ready
          </span>
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Dhruv Sonagara
        </h1>
        <p className="mt-2 text-base text-muted">
          B.Tech Computer Science and Engineering • SVNIT Surat, India
        </p>

        <p className="mt-6 max-w-2xl text-sm leading-6 text-muted">
          Phase 0 foundation is active. Design tokens, typography, Next.js App Router shell,
          architecture blueprint, and database plan are initialized and verified.
        </p>
      </section>
    </main>
  );
}
