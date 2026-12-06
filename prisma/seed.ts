import { PrismaClient, ReviewStatus, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.reviewHelpfulVote.deleteMany();
  await prisma.ownerResponse.deleteMany();
  await prisma.review.deleteMany();
  await prisma.business.deleteMany();
  await prisma.user.deleteMany();

  const [admin, owner, user] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Admin",
        email: "admin@demo.local",
        role: UserRole.ADMIN,
        karma: 100,
        trustScore: 100,
      },
    }),
    prisma.user.create({
      data: {
        name: "Business Owner",
        email: "owner@demo.local",
        role: UserRole.OWNER,
        karma: 10,
        trustScore: 30,
      },
    }),
    prisma.user.create({
      data: {
        name: "Demo User",
        email: "user@demo.local",
        role: UserRole.USER,
        karma: 5,
        trustScore: 15,
      },
    }),
  ]);

  const cafe = await prisma.business.create({
    data: {
      name: "Maple Street Cafe",
      category: "Restaurant",
      latitude: 12.9716,
      longitude: 77.5946,
      address: "12 Maple Street",
      ownerId: owner.id,
      averageRating: 4.5,
      reviewCount: 2,
    },
  });

  const gym = await prisma.business.create({
    data: {
      name: "IronWorks Gym",
      category: "Gym",
      latitude: 12.9721,
      longitude: 77.5931,
      address: "77 Industrial Road",
      ownerId: owner.id,
      averageRating: 4.0,
      reviewCount: 1,
    },
  });

  const published1 = await prisma.review.create({
    data: {
      businessId: cafe.id,
      userId: user.id,
      rating: 5,
      content:
        "Great coffee and friendly staff. The croissant was fresh and buttery.",
      status: ReviewStatus.PUBLISHED,
      valueScore: 5,
      serviceScore: 5,
      qualityScore: 5,
      photos: ["https://picsum.photos/seed/cafe/800/600"],
    },
  });

  await prisma.review.create({
    data: {
      businessId: cafe.id,
      userId: user.id,
      rating: 4,
      content: "Nice ambience. Slightly crowded on weekends.",
      status: ReviewStatus.PUBLISHED,
      valueScore: 4,
      serviceScore: 4,
      qualityScore: 4,
    },
  });

  await prisma.review.create({
    data: {
      businessId: gym.id,
      userId: user.id,
      rating: 4,
      content: "Solid equipment. Could improve cleanliness.",
      status: ReviewStatus.PUBLISHED,
      valueScore: 4,
      serviceScore: 3,
      qualityScore: 4,
    },
  });

  await prisma.review.create({
    data: {
      businessId: cafe.id,
      userId: user.id,
      rating: 2,
      content: "Fake scam! This place overcharges.",
      status: ReviewStatus.PENDING,
      valueScore: 2,
      serviceScore: 2,
      qualityScore: 2,
    },
  });

  await prisma.ownerResponse.create({
    data: {
      reviewId: published1.id,
      ownerId: owner.id,
      content:
        "Thanks for visiting! We’re glad you loved the croissant — hope to see you again.",
    },
  });

  await prisma.reviewHelpfulVote.create({
    data: {
      reviewId: published1.id,
      userId: admin.id,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
