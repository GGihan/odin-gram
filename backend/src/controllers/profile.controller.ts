import type { UpdateProfileInput } from '../schemas/profile.schema';
import { profileService } from '../services/profile.service';
import type { RequestHandler } from 'express';

export const updateProfile: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const updateData = req.body as UpdateProfileInput;

  const { data } = await profileService.updateProfile(userId, updateData);

  return res.json({
    success: true,
    data,
  });
};

export const updateUserAvatar: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const fileBuffer = req.file?.buffer;

  const { data } = await profileService.updateUserAvatar(userId, fileBuffer);

  return res.json({
    success: true,
    data,
  });
};

export const deleteUserAvatar: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const username = req.user!.username;

  const { data } = await profileService.deleteUserAvatar(userId, username);

  return res.json({
    success: true,
    message: 'Avatar has been removed.',
    data,
  });
};
