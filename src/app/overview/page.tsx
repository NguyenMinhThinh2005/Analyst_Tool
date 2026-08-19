import Link from "next/link";
import {
  formatContentAgeDisplay,
  formatMetricDisplay,
  formatPublishedAtDisplay,
  MOCK_OVERVIEW_DATA,
} from "@/lib/dashboard/mock-overview";

export default function OverviewPage() {
  const { header, platforms, rows } = MOCK_OVERVIEW_DATA;

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Bar / Header */}
      <header className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold uppercase tracking-wider text-[var(--muted)]">
                {header.phase}
              </span>
              <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-900/50 dark:text-amber-200">
                {header.badge}
              </span>
            </div>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-4xl">
              {header.title}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--background)]"
            >
              &larr; Foundation Home
            </Link>
          </div>
        </div>

        {/* Data Health Notice */}
        <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-base text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
          <p className="font-semibold">{header.healthNotice}</p>
        </div>
      </header>

      {/* Platform Summary Cards */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-[var(--foreground)]">
          Platform Summary
        </h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          {platforms.map((p) => (
            <div
              key={p.platform}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  {p.platform}
                </h3>
                <span className="rounded-md border border-gray-300 bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
                  {p.statusBadge}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-[var(--muted)]">
                    Mock Contents
                  </span>
                  <p className="mt-1 text-2xl font-bold text-[var(--foreground)]">
                    {p.mockContentCount}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-[var(--muted)]">
                    Observations
                  </span>
                  <p className="mt-1 text-2xl font-bold text-[var(--foreground)]">
                    {p.mockObservationCount}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Content & Metrics Table */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              Mock Content &amp; Normalized Metrics
            </h2>
            <p className="mt-1 text-sm font-medium text-[var(--muted)]">
              Demonstrates zero vs. not_available vs. permission_denied value
              semantics and explicit timezone handling.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
          <table className="min-w-full divide-y divide-[var(--border)] text-left text-sm sm:text-base">
            <thead className="bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-700 dark:bg-gray-800/60 dark:text-gray-300">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  Platform
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Content / Channel
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Published At &amp; Timezone
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Content Age
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Metric
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Value / Status
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Normalization
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-gray-900">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/40"
                >
                  <td className="whitespace-nowrap px-5 py-4 font-bold">
                    {row.platform}
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-bold text-[var(--foreground)]">
                      {row.contentTitle}
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-[var(--muted)]">
                      {row.channelName} ({row.contentType})
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-800 dark:text-gray-200">
                    {formatPublishedAtDisplay(
                      row.publishedAtIso,
                      row.channelTimezone,
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-800 dark:text-gray-200">
                    {formatContentAgeDisplay(row.contentAgeSeconds)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-sm font-semibold text-gray-800 dark:text-gray-200">
                    {row.metricDefinitionId}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    {row.status === "available" ? (
                      <span className="inline-block rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-base font-bold text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        {formatMetricDisplay(row.status, row.numericValue)}
                      </span>
                    ) : row.status === "not_available" ? (
                      <span className="inline-block rounded-md border border-gray-300 bg-gray-100 px-2.5 py-1 text-sm font-semibold text-gray-800 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200">
                        {formatMetricDisplay(row.status, row.numericValue)}
                      </span>
                    ) : (
                      <span className="inline-block rounded-md border border-red-300 bg-red-50 px-2.5 py-1 text-sm font-semibold text-red-800 dark:border-red-700 dark:bg-red-950/40 dark:text-red-300">
                        {formatMetricDisplay(row.status, row.numericValue)}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                    {row.normalizationKind} v{row.normalizationVersion}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
