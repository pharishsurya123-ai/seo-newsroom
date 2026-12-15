export const POST_CARD_SELECT = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  featuredImage: true,
  readTime: true,
  publishedAt: true,
  type: true,
  isTamil: true,
  status: true,
  category: { select: { id: true, name: true, slug: true, color: true } },
  author: { select: { name: true, avatar: true } },
} as const;
