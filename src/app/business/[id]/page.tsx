import Link from "next/link";
import { notFound } from "next/navigation";

import { RatingStars } from "@/app/_components/RatingStars";
import { TopNav } from "@/app/_components/TopNav";
import { submitReview } from "@/app/_actions/reviews";
import { prisma } from "@/lib/db";

type BusinessPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BusinessPage({ params }: BusinessPageProps) {
  const { id } = await params;

  const business = await prisma.business.findUnique({
    where: { id },
  });

  if (!business) notFound();

  const reviews = await prisma.review.findMany({
    where: { businessId: id, status: "PUBLISHED" },
    include: {
      user: { select: { name: true } },
      ownerResponse: true,
      helpfulVotes: true,
    },
    orderBy: [{ createdAt: "desc" }],
    take: 50,
  });

  async function action(formData: FormData) {
    "use server";

    const rating = Number(formData.get("rating"));
    const content = String(formData.get("content") ?? "").trim();

    const valueScore = Number(formData.get("valueScore") || 0) || undefined;
    const serviceScore = Number(formData.get("serviceScore") || 0) || undefined;
    const qualityScore = Number(formData.get("qualityScore") || 0) || undefined;

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }
    if (!content) throw new Error("Content is required");

    await submitReview({
      businessId: id,
      rating,
      content,
      valueScore,
      serviceScore,
      qualityScore,
    });
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <TopNav />

      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
              ← Back
            </Link>
            <h1 className="mt-2 truncate text-2xl font-semibold tracking-tight text-zinc-900">
              {business.name}
            </h1>
            <div className="mt-1 text-sm text-zinc-600">
              {business.category} · {business.address}
            </div>
          </div>
          <div className="shrink-0 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-right">
            <div className="flex justify-end">
              <RatingStars value={business.averageRating} />
            </div>
            <div className="mt-1 text-xs text-zinc-600">
              {business.averageRating.toFixed(1)} · {business.reviewCount} reviews
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <section className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-zinc-900">Published reviews</h2>
            <div className="mt-3 flex flex-col gap-3">
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
                  No published reviews yet.
                </div>
              ) : (
                reviews.map((r) => (
                  <article key={r.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-zinc-900">
                          {r.user.name}
                        </div>
                        <div className="mt-1 text-xs text-zinc-600">
                          {new Date(r.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="shrink-0">
                        <RatingStars value={r.rating} />
                        <div className="mt-1 text-right text-xs text-zinc-600">
                          {r.helpfulVotes.length} helpful
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-800">{r.content}</p>

                    {(r.valueScore || r.serviceScore || r.qualityScore) && (
                      <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-zinc-600">
                        <div className="rounded-xl bg-zinc-50 px-3 py-2">
                          Value: {r.valueScore ?? "-"}
                        </div>
                        <div className="rounded-xl bg-zinc-50 px-3 py-2">
                          Service: {r.serviceScore ?? "-"}
                        </div>
                        <div className="rounded-xl bg-zinc-50 px-3 py-2">
                          Quality: {r.qualityScore ?? "-"}
                        </div>
                      </div>
                    )}

                    {r.ownerResponse && (
                      <div className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
                        <div className="text-xs font-semibold text-zinc-800">
                          Owner response
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-800">
                          {r.ownerResponse.content}
                        </p>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          </section>

          <aside className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-zinc-900">Submit a review</h2>
            <p className="mt-1 text-xs text-zinc-600">
              Your review will be hidden until an admin approves it.
            </p>

            <form action={action} className="mt-3 rounded-2xl border border-zinc-200 bg-white p-4">
              <label className="block text-xs font-medium text-zinc-700">Rating</label>
              <select
                name="rating"
                defaultValue="5"
                className="mt-1 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-zinc-400"
              >
                <option value="5">5</option>
                <option value="4">4</option>
                <option value="3">3</option>
                <option value="2">2</option>
                <option value="1">1</option>
              </select>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Value</label>
                  <input
                    name="valueScore"
                    placeholder="1-5"
                    className="mt-1 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-zinc-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Service</label>
                  <input
                    name="serviceScore"
                    placeholder="1-5"
                    className="mt-1 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-zinc-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Quality</label>
                  <input
                    name="qualityScore"
                    placeholder="1-5"
                    className="mt-1 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-zinc-400"
                  />
                </div>
              </div>

              <label className="mt-3 block text-xs font-medium text-zinc-700">Review</label>
              <textarea
                name="content"
                rows={5}
                placeholder="Share details about your experience"
                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-400"
              />

              <button className="mt-4 h-10 w-full rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800">
                Submit (Pending)
              </button>
            </form>

            <div className="mt-3 rounded-2xl border border-zinc-200 bg-white p-4 text-xs text-zinc-600">
              Demo accounts:
              <div className="mt-2">
                Admin: admin@demo.local
                <br />
                User: user@demo.local
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
