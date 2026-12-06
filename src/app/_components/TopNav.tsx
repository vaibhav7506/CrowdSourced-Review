import Link from "next/link";

export function TopNav() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-sm font-semibold text-zinc-900">
          Crowdsourced Reviews
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            href="/admin/reviews"
            className="rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
