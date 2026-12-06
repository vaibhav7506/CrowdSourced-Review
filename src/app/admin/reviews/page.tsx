import Link from "next/link";

import { bulkModerateReviews } from "@/app/_actions/reviews";
import { TopNav } from "@/app/_components/TopNav";
import { RatingStars } from "@/app/_components/RatingStars";
import { prisma } from "@/lib/db";

const FLAG_WORDS = ["fake", "scam", "fraud", "cheat", "abuse", "worst"];

type AdminReviewsProps = {
  searchParams?: Promise<{ q?: string }>;
};

export default async function AdminReviewsPage({ searchParams }: AdminReviewsProps) {
  const sp = (await searchParams) ?? {};
  const q = sp.q?.trim();

  const pending = await prisma.review.findMany({
    where: {
      status: "PENDING",
      ...(q
        ? {
            OR: [{ content: { contains: q } }],
          }
        : {}),
    },
    include: {
      business: { select: { id: true, name: true } },
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "asc" },
    take: 200,
  });

  async function approve(formData: FormData) {
    "use server";
    const ids = formData.getAll("reviewId").map(String);
    await bulkModerateReviews({ reviewIds: ids, action: "approve" });
  }

  async function reject(formData: FormData) {
    "use server";
    const ids = formData.getAll("reviewId").map(String);
    await bulkModerateReviews({ reviewIds: ids, action: "reject" });
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <TopNav />

      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
              Admin moderation
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Pending reviews are hidden from the public until approved.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            Home
          </Link>
        </div>

        <form className="mt-6 flex gap-2 rounded-2xl border border-zinc-200 bg-white p-4">
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search pending reviews"
            className="h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-zinc-400"
          />
          <button className="h-10 rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800">
            Search
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3">
            <div className="text-sm font-semibold text-zinc-900">Pending ({pending.length})</div>
            <div className="text-xs text-zinc-600">
              Flag words: {FLAG_WORDS.join(", ")}
            </div>
          </div>

          {pending.length === 0 ? (
            <div className="p-4 text-sm text-zinc-600">No pending reviews.</div>
          ) : (
            <form className="p-4">
              <div className="flex flex-wrap gap-2">
                <button
                  formAction={approve}
                  className="h-10 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-500"
                >
                  Bulk approve
                </button>
                <button
                  formAction={reject}
                  className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-medium text-white hover:bg-rose-500"
                >
                  Bulk reject
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-3">
                {pending.map((r) => {
                  const lc = r.content.toLowerCase();
                  const flagged = FLAG_WORDS.some((w) => lc.includes(w));

                  return (
                    <label
                      key={r.id}
                      className={
                        "block rounded-2xl border p-4 " +
                        (flagged
                          ? "border-amber-300 bg-amber-50"
                          : "border-zinc-200 bg-white")
                      }
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            name="reviewId"
                            value={r.id}
                            className="mt-1 h-4 w-4"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-zinc-900">
                              {r.business.name}
                            </div>
                            <div className="mt-1 text-xs text-zinc-600">
                              By {r.user.name} ({r.user.email}) · {new Date(r.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <RatingStars value={r.rating} />
                          {flagged && (
                            <div className="mt-1 text-xs font-semibold text-amber-700">
                              Flagged
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-800">
                        {r.content}
                      </p>

                      <div className="mt-3 text-xs text-zinc-600">
                        <Link
                          href={`/business/${r.business.id}`}
                          className="underline hover:text-zinc-900"
                        >
                          View business
                        </Link>
                      </div>
                    </label>
                  );
                })}
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
