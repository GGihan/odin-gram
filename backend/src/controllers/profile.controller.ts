import type { UpdateProfileInput } from '../schemas/profile.schema';
import { profileService } from '../services/profile.service';
import type { RequestHandler } from 'express';
import type { TypedHandler } from '../types/express';

export const updateProfile: TypedHandler<{
  reqBody: UpdateProfileInput;
}> = async (req, res) => {
  const userId = req.user!.id;
  const updateData = req.body;

  const updatedProfile = await profileService.updateProfile(userId, updateData);

  res.json({
    success: true,
    data: {
      profile: updatedProfile,
    },
  });
};

export const updateUserAvatar: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const fileBuffer = req.file?.buffer;

  const updatedProfile = await profileService.updateUserAvatar(
    userId,
    fileBuffer,
  );

  res.json({
    success: true,
    data: {
      profile: updatedProfile,
    },
  });
};

export const deleteUserAvatar: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const username = req.user!.username;

  const updatedProfile = await profileService.deleteUserAvatar(
    userId,
    username,
  );

  return res.json({
    success: true,
    message: 'Avatar has been removed.',
    data: {
      profile: updatedProfile,
    },
  });
};
