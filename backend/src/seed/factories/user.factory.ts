import { faker } from '@faker-js/faker/locale/en';
import type { Prisma } from '../../../generated/prisma/client';

function makeGravatarUrl(): string {
  // Exact 512x512 matching Gravatar settings
  const hash = faker.string
    .hexadecimal({ length: 64, prefix: '' })
    .toLowerCase();
  return `https://www.gravatar.com/avatar/${hash}?s=512&d=identicon`;
}

export function makeUserWithProfileInput(
  overrides?: Partial<Prisma.UserCreateInput>,
): Prisma.UserCreateInput {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  const rawUsername = faker.internet
    .username({ firstName, lastName })
    .toLowerCase();
  const username = rawUsername.replace(/[^a-z0-9_]/g, '').slice(0, 30);
  const displayName = `${firstName} ${lastName}`.slice(0, 30);

  return {
    username,
    password: '$2b$10$EpRnTzVlqHNP0.fUbXUwSOyuiXe/QLSUG6x8ecJGSKkbp1c3.12ea',
    role: 'SEED',
    profile: {
      create: {
        displayName,
        avatarUrl: makeGravatarUrl(),
        bio:
          faker.helpers.maybe(() => faker.person.bio().slice(0, 100), {
            probability: 0.7,
          }) ?? null,
      },
    },
    ...overrides,
  };
}
