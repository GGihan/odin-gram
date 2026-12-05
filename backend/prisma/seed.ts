import { faker } from '@faker-js/faker/locale/en';
import { prisma } from '../src/lib/prisma';
import { runStandardScenario } from '../src/seed/scenarios/standard.scenario';

async function main() {
  console.log('Start seeding...');
  faker.seed(1337);

  await prisma.comment.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  console.log('Cleared existing data.');

  await runStandardScenario(prisma);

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
