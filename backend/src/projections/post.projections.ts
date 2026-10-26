import type { Prisma } from '../../generated/prisma/client';

const authorSelect = {
  id: true,
  profile: {
    select: {
      displayName: true,
      avatarUrl: true,
    },
  },
} as const satisfies Prisma.UserSelect;

const postBaseSelect = {
  id: true,
  title: true,
  content: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.PostSelect;

export const postCardSelect = {
  ...postBaseSelect,
  author: {
    select: authorSelect,
  },
  attachments: true,
  comments: {
    select: {
      id: true,
      content: true,
      createdAt: true,
      updatedAt: true,
      author: {
        select: authorSelect,
      },
    },
    take: 5,
    orderBy: { createdAt: 'desc' },
  },
  _count: {
    select: {
      comments: true,
      likes: true,
    },
  },
} as const satisfies Prisma.PostSelect;

export type PostCard = Prisma.PostGetPayload<{
  select: typeof postCardSelect;
}>;
