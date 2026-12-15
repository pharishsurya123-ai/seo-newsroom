import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function check() {
  const scheduled = await prisma.post.findMany({
    where: {
      OR: [
        { status: 'SCHEDULED' },
        { scheduledAt: { not: null } }
      ]
    },
    select: { id: true, title: true, status: true, scheduledAt: true, publishedAt: true }
  });
  console.log('Scheduled posts count:', scheduled.length);
  scheduled.forEach(p => console.log(p));

  const latest = await prisma.post.findFirst({
    orderBy: { publishedAt: 'desc' },
    select: { id: true, title: true, publishedAt: true }
  });
  console.log('Latest published post:', latest);
}

check().finally(() => prisma.$disconnect());
