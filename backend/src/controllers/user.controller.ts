import type { RequestHandler } from 'express';
import type { SearchUserQuery } from '../schemas/user.schema';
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
