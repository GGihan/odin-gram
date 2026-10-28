import type { Prisma } from '../../generated/prisma/client';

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

const commentBaseSelect = {
  id: true,
  content: true,
  createdAt: true,
  updatedAt: true,
  authorId: true,
  postId: true,
} as const satisfies Prisma.CommentSelect;

export const commentCardSelect = {
  ...commentBaseSelect,
  author: {
    select: authorSelect,
  },
  _count: {
    select: {
      likes: true,
    },
  },
} as const satisfies Prisma.CommentSelect;

export type CommentCard = Prisma.CommentGetPayload<{
  select: typeof commentCardSelect;
}>;
