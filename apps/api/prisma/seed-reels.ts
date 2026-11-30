import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedReels() {
  console.log('[SEED-REELS] Seeding initial video reels...');

  // Get first 6 products if available
  const products = await prisma.product.findMany({
    take: 6,
    select: { id: true, name: true },
  });

  const reelsData = [
    {
      title: 'Lavender Chanderi Silk Kurti Set',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-in-traditional-dress-in-a-field-41555-large.mp4',
      videoType: 'DIRECT_CDN',
      thumbnailUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
      badgeText: 'POPULAR',
      viewCount: '45.1K',
      displayOrder: 1,
      isActive: true,
      productId: products[0]?.id || null,
    },
    {
      title: 'Handcrafted Chikankari Pastel Blue Suit',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-showing-a-fashion-dress-41558-large.mp4',
      videoType: 'DIRECT_CDN',
      thumbnailUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
      badgeText: 'CLASSIC',
      viewCount: '78.4K',
      displayOrder: 2,
      isActive: true,
      productId: products[1]?.id || null,
    },
    {
      title: 'Indigo Block-Printed Pure Cotton Kurti',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-model-posing-in-a-pink-and-gold-dress-41559-large.mp4',
      videoType: 'DIRECT_CDN',
      thumbnailUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
      badgeText: 'NEW',
      viewCount: '12.1K',
      displayOrder: 3,
      isActive: true,
      productId: products[2]?.id || null,
    },
    {
      title: 'Midnight Black Regal Anarkali Gown',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-wearing-a-gold-dress-41561-large.mp4',
      videoType: 'DIRECT_CDN',
      thumbnailUrl: 'https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=800&q=80',
      badgeText: 'FASHION',
      viewCount: '95.6K',
      displayOrder: 4,
      isActive: true,
      productId: products[3]?.id || null,
    },
    {
      title: 'Royal Mustard Bandhani Festive Flared Kurti',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-posing-in-traditional-indian-outfit-41560-large.mp4',
      videoType: 'DIRECT_CDN',
      thumbnailUrl: 'https://images.unsplash.com/photo-1610030469668-935a8df2d3e9?auto=format&fit=crop&w=800&q=80',
      badgeText: 'TRENDING',
      viewCount: '1.1M',
      displayOrder: 5,
      isActive: true,
      productId: products[4]?.id || null,
    },
    {
      title: 'Crimson Leheriya Mirror Work Festive Kurta',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-model-holding-a-veil-in-an-ethnic-dress-41557-large.mp4',
      videoType: 'DIRECT_CDN',
      thumbnailUrl: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=80',
      badgeText: 'VIRAL',
      viewCount: '52.1K',
      displayOrder: 6,
      isActive: true,
      productId: products[5]?.id || null,
    },
  ];

  // Check if reels already exist
  const count = await prisma.videoReel.count();
  if (count === 0) {
    for (const reel of reelsData) {
      await prisma.videoReel.create({ data: reel });
    }
    console.log(`[SEED-REELS] Seeded ${reelsData.length} video reels successfully!`);
  } else {
    console.log(`[SEED-REELS] Already found ${count} video reels. Skipping seed.`);
  }
}

seedReels()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
