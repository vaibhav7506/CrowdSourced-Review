"use server";

import { ReviewStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db";

export async function submitReview(input: {
  businessId: string;
  rating: number;
  content: string;
  valueScore?: number;
  serviceScore?: number;
  qualityScore?: number;
}) {
  const user = await prisma.user.findFirst({ where: { email: "user@demo.local" } });
  if (!user) throw new Error("Seed user not found");

  await prisma.review.create({
    data: {
      businessId: input.businessId,
      userId: user.id,
      rating: input.rating,
      content: input.content,
      status: ReviewStatus.PENDING,
      valueScore: input.valueScore,
      serviceScore: input.serviceScore,
      qualityScore: input.qualityScore,
    },
  });

  revalidatePath(`/business/${input.businessId}`);
  revalidatePath(`/admin/reviews`);
}

async function recomputeBusinessCache(businessId: string) {
  const agg = await prisma.review.aggregate({
    where: { businessId, status: ReviewStatus.PUBLISHED },
    _avg: { rating: true },
    _count: { rating: true },
  });

  const avg = agg._avg.rating ?? 0;
  const count = agg._count.rating ?? 0;

  await prisma.business.update({
    where: { id: businessId },
    data: { averageRating: avg, reviewCount: count },
  });
}

export async function bulkModerateReviews(input: {
  reviewIds: string[];
  action: "approve" | "reject";
}) {
  if (input.reviewIds.length === 0) return;

  const admin = await prisma.user.findFirst({ where: { email: "admin@demo.local" } });
  if (!admin) throw new Error("Seed admin not found");

  const reviews = await prisma.review.findMany({
    where: { id: { in: input.reviewIds } },
    select: { id: true, businessId: true },
  });

  await prisma.review.updateMany({
    where: { id: { in: input.reviewIds } },
    data: {
      status: input.action === "approve" ? ReviewStatus.PUBLISHED : ReviewStatus.REJECTED,
    },
  });

  const affectedBusinesses = Array.from(new Set(reviews.map((r) => r.businessId)));
  await Promise.all(affectedBusinesses.map((id) => recomputeBusinessCache(id)));

  revalidatePath(`/`);
  revalidatePath(`/admin/reviews`);
  affectedBusinesses.forEach((id) => revalidatePath(`/business/${id}`));
}
