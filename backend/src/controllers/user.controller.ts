import type { RequestHandler } from 'express';
import type { GetUserParams, SearchUserQuery } from '../schemas/user.schema';
import { userService } from '../services/user.service';

export const searchUser: RequestHandler = async (req, res) => {
  const query = req.query as unknown as SearchUserQuery;
  const userId = req.user!.id;

  if (!query.search || query.search.length === 0) {
    return res.json({
      success: true,
      data: {
        users: [],
      },
    });
  }

  const { items, pagination } = await userService.searchUser(userId, query);

  return res.json({
    success: true,
    data: {
      users: items,
      pagination,
    },
  });
};

export const getUser: RequestHandler = async (req, res) => {
  const { userId: targetUserId } = req.params as GetUserParams;

  const targetUser = await userService.getUser(targetUserId);

  return res.json({
    success: true,
    data: {
      user: targetUser,
    },
  });
};
