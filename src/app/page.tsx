import Link from "next/link";

import { TopNav } from "@/app/_components/TopNav";
import { RatingStars } from "@/app/_components/RatingStars";
import { prisma } from "@/lib/db";

type HomeProps = {
  searchParams?: Promise<{ category?: string; q?: string; minRating?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const sp = (await searchParams) ?? {};
  const q = sp.q?.trim();
  const category = sp.category?.trim();
  const minRating = sp.minRating ? Number(sp.minRating) : undefined;

  const businesses = await prisma.business.findMany({
    where: {
      ...(category ? { category } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { address: { contains: q } },
            ],
          }
        : {}),
      ...(minRating ? { averageRating: { gte: minRating } } : {}),
    },
    orderBy: [{ averageRating: "desc" }, { reviewCount: "desc" }],
    take: 50,
  });

  const categories = await prisma.business.findMany({
    select: { category: true },
    distinct: ["category"],
    orderBy: { category: "asc" },
  });

  return (
    <div className="min-h-screen bg-zinc-50">
      <TopNav />

      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Discover businesses
          </h1>
          <p className="text-sm text-zinc-600">
            Reviews are moderated. Newly submitted reviews start as pending.
          </p>
        </div>

        <form className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:grid-cols-4">
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search by name or address"
            className="h-10 rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-zinc-400"
          />
          <select
            name="category"
            defaultValue={category ?? ""}
            className="h-10 rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-zinc-400"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.category} value={c.category}>
                {c.category}
              </option>
            ))}
          </select>
          <select
            name="minRating"
            defaultValue={minRating?.toString() ?? ""}
            className="h-10 rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-zinc-400"
          >
            <option value="">Any rating</option>
            <option value="4">4+ stars</option>
            <option value="3">3+ stars</option>
            <option value="2">2+ stars</option>
          </select>
          <button className="h-10 rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800">
            Apply
          </button>
        </form>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {businesses.map((b) => (
            <Link
              key={b.id}
              href={`/business/${b.id}`}
              className="rounded-2xl border border-zinc-200 bg-white p-4 hover:border-zinc-300"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-base font-semibold text-zinc-900">
                    {b.name}
                  </div>
                  <div className="mt-1 truncate text-sm text-zinc-600">
                    {b.category} · {b.address}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="flex justify-end">
                    <RatingStars value={b.averageRating} />
                  </div>
                  <div className="mt-1 text-xs text-zinc-600">
                    {b.averageRating.toFixed(1)} · {b.reviewCount} reviews
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
