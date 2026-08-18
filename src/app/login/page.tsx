import { login } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6">
      <form
        action={login}
        className="w-full rounded-2xl border border-[var(--border)] bg-white p-8 shadow-sm"
      >
        <h1 className="text-2xl font-semibold">Internal access</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Single-user gate for the MVP foundation. Credentials stay server-side
          in environment variables.
        </p>

        {params.error ? (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            Invalid credentials or auth configuration.
          </p>
        ) : null}

        <label className="mt-6 block text-sm font-medium" htmlFor="username">
          Username
        </label>
        <input
          className="mt-2 w-full rounded-lg border border-[var(--border)] px-3 py-2"
          id="username"
          name="username"
          autoComplete="username"
          required
        />

        <label className="mt-4 block text-sm font-medium" htmlFor="password">
          Password
        </label>
        <input
          className="mt-2 w-full rounded-lg border border-[var(--border)] px-3 py-2"
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />

        <button
          className="mt-6 w-full rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white"
          type="submit"
        >
          Sign in
        </button>
      </form>
    </main>
  );
}
