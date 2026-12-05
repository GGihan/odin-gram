import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { ConflictError } from '../errors/app.error';
import { profileService } from './profile.service';
import {
  userSummarySelect,
  type UserSummary,
} from '../projections/user.projections';
import type { ServiceResult } from '../types/service.types';
import { randomBytes } from 'node:crypto';
import { seedGuestScenario } from '../seed/scenarios/guest.scenario';

export const authService = {
  async createUser(
    username: string,
    password: string,
  ): Promise<ServiceResult<UserSummary>> {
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
      select: userSummarySelect,
    });

    return { data: newUser };
  },

  async createGuest(): Promise<ServiceResult<UserSummary>> {
    const suffix = randomBytes(8).toString('hex');
    const username = `guest_${suffix}`;
    const unmatchablePassword = randomBytes(32).toString('hex');
    const displayName = `Guest ${suffix.slice(0, 6).toUpperCase()}`;
    const avatarUrl = profileService.getDefaultAvatarUrl(username);
    const bio = 'Exploring Odin-Gram as a Guest';

    const newGuest = await prisma.$transaction(async (tx) => {
      const guest = await tx.user.create({
        data: {
          username,
          password: unmatchablePassword,
          role: 'GUEST',
          profile: {
            create: {
              displayName,
              avatarUrl,
              bio,
            },
          },
        },
        select: userSummarySelect,
      });

      await seedGuestScenario(tx, guest.id);
      return guest;
    });

    return { data: newGuest };
  },
};
