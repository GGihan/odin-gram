import type { RequestHandler } from 'express';
import type { GetUserParams, SearchUserQuery } from '../schemas/user.schema';
import { userService } from '../services/user.service';

export const searchUser: RequestHandler = async (req, res) => {
  const { search } = req.query as SearchUserQuery;
  const userId = req.user!.id;

  if (!search || search.length === 0) {
    return res.json({
      success: true,
      data: {
        users: [],
      },
    });
  }

  const users = await userService.searchUser(userId, search);

  return res.json({
    success: true,
    data: {
      users,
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
