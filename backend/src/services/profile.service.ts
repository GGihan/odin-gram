import { BadRequestError, NotFoundError } from '../errors/app.error';
import { generateGravatarUrl } from '../lib/gravatar';
import { prisma } from '../lib/prisma';
import type { UpdateProfileInput } from '../schemas/profile.schema';
import { cloudinaryService } from './cloudinary.service';

export const profileService = {
  getDefaultAvatarUrl(identifier: string): string {
    return generateGravatarUrl(identifier, {
      size: 256,
      defaultImage: 'identicon', // Unique geometric pattern derived from the hash
    });
  },

  async updateProfile(userId: string, updateData: UpdateProfileInput) {
    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: updateData,
    });

    return updatedProfile;
  },

  async updateUserAvatar(userId: string, fileBuffer: Buffer | undefined) {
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
    });

    return updatedProfile;
  },

  async deleteUserAvatar(userId: string, username: string) {
    const profile = await prisma.profile.findUnique({
      where: { userId },
      select: { avatarUrl: true },
    });

    if (!profile) {
      throw new NotFoundError('Profile not found');
    }

    if (!profile.avatarUrl) {
      return profile;
    }

    const oldAvatarUrl = profile?.avatarUrl;
    const defaultAvatarUrl = this.getDefaultAvatarUrl(username);

    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: { avatarUrl: defaultAvatarUrl },
    });

    const publicId = cloudinaryService.getPublicIdFromUrl(oldAvatarUrl);
    if (publicId) {
      cloudinaryService.deleteFromCloud(publicId).catch(() => null);
    }

    return updatedProfile;
  },
};
