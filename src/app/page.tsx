const foundations = [
  "Facebook Page + YouTube + TikTok (read-only)",
  "Deterministic-first analytics",
  "Evidence-first recommendations",
  "Human approval before strategic decisions",
];

export default function Home() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-16">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
          Phase 0 · Foundation
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          Channel Profit Analyst
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
          Nền móng dự án đã được khởi tạo theo DNA_LOCK v0.2. Chưa kết nối API
          nền tảng và chưa có AI outbound calls ở phase này.
        </p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {foundations.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm"
            >
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-8 border-t border-[var(--border)] pt-6">
          <a
            href="/overview"
            className="inline-flex items-center rounded-lg bg-[var(--foreground)] px-4 py-2.5 text-sm font-medium text-[var(--background)] hover:opacity-90"
          >
            Go to Mock Overview Dashboard &rarr;
          </a>
        </div>
      </div>
    </main>
  );
}
