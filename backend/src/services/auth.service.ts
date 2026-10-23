import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { ConflictError } from '../errors/app.error';
import { profileService } from './profile.service';

export const authService = {
  async createUser(username: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const displayName = username;
    const avatarUrl = profileService.getDefaultAvatarUrl(username);

    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      throw new ConflictError('Username is already taken');
    }

    const newUser = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        profile: {
          create: {
            displayName,
            avatarUrl,
          },
        },
      },
      select: {
        id: true,
        username: true,
        createdAt: true,
        profile: true,
      },
    });

    return newUser;
  },
};
