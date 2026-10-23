import { generateGravatarUrl } from '../lib/gravatar';

export const profileService = {
  getDefaultAvatarUrl(identifier: string): string {
    return generateGravatarUrl(identifier, {
      size: 256,
      defaultImage: 'identicon', // Unique geometric pattern derived from the hash
    });
  },
};
