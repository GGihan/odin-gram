import type { Prisma } from '../../generated/prisma/client';
import { commentCardSelect } from './comment.projections';

const authorSelect = {
  id: true,
  profile: {
    select: {
      id: true,
      displayName: true,
      avatarUrl: true,
      userId: true,
    },
  },
} as const satisfies Prisma.UserSelect;

const postBaseSelect = {
  id: true,
  title: true,
  content: true,
  createdAt: true,
  updatedAt: true,
  authorId: true,
} as const satisfies Prisma.PostSelect;

export const postCardSelect = {
  ...postBaseSelect,
  author: {
    select: authorSelect,
  },
  attachments: true,
  comments: {
    select: commentCardSelect,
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
