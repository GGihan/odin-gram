import { prisma } from '../../src/lib/prisma';

// Resets only database test data, that isn't created by prisma seed.js
export async function resetDb() {
  await prisma.attachment.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.post.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "Session" CASCADE;');
}
