import { BadRequestError, NotFoundError } from '../errors/app.error';
import { generateGravatarUrl } from '../lib/gravatar';
import { prisma } from '../lib/prisma';
import {
  profileBaseSelect,
  type ProfileBase,
} from '../projections/profile.projections';
import type { UpdateProfileInput } from '../schemas/profile.schema';
import { cloudinaryService } from './cloudinary.service';

export const profileService = {
  getDefaultAvatarUrl(identifier: string): string {
    return generateGravatarUrl(identifier, {
      size: 256,
      defaultImage: 'identicon', // Unique geometric pattern derived from the hash
    });
  },

  async updateProfile(
    userId: string,
    updateData: UpdateProfileInput,
  ): Promise<ProfileBase> {
    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: updateData,
      select: profileBaseSelect,
    });

    return updatedProfile;
  },

  async updateUserAvatar(
    userId: string,
    fileBuffer: Buffer | undefined,
  ): Promise<ProfileBase> {
    if (!fileBuffer) {
      throw new BadRequestError('File not found');
    }

    const uploadResult = await cloudinaryService.uploadUserAvatar(
      fileBuffer,
      userId,
    );
    const avatarUrl = uploadResult.secure_url;

    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: { avatarUrl },
      select: profileBaseSelect,
    });

    return updatedProfile;
  },

  async deleteUserAvatar(
    userId: string,
    username: string,
  ): Promise<ProfileBase> {
    const profile = await prisma.profile.findUnique({
      where: { userId },
      select: { avatarUrl: true },
    });

    if (!profile) {
      throw new NotFoundError('Profile not found');
    }

    const oldAvatarUrl = profile?.avatarUrl;
    const defaultAvatarUrl = this.getDefaultAvatarUrl(username);

    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: { avatarUrl: defaultAvatarUrl },
      select: profileBaseSelect,
    });

    const publicId = cloudinaryService.getPublicIdFromUrl(oldAvatarUrl);
    if (publicId) {
      cloudinaryService.deleteFromCloud(publicId).catch(() => null);
    }

    return updatedProfile;
  },
};
