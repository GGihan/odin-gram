import { prisma } from '../src/lib/prisma';

async function main() {
  console.log('Start seeding...');

  await prisma.user.deleteMany();
  await prisma.session.deleteMany();

  console.log('Cleared existing data.');

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error('Error during seeding:', error);
    await prisma.$disconnect();
    process.exit(1);
  });
