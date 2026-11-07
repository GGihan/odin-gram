import { createHash } from 'node:crypto';

type GravatarDefault =
  'identicon' | 'retro' | 'robohash' | 'monsterid' | 'wavatar' | 'mp';

interface GravatarOptions {
  size?: number;
  defaultImage?: GravatarDefault;
}

export function generateGravatarUrl(
  identifier: string, // Email or username
  options: GravatarOptions = {},
): string {
  const { size = 512, defaultImage = 'identicon' } = options;

  // Sanitize according to Gravatar specification
  const cleaned = identifier.trim().toLowerCase();

  // Compute SHA-256 hash using native Node.js crypto
  const hash = createHash('sha256').update(cleaned).digest('hex');

  // Return the secure Gravatar CDN URL
  return `https://www.gravatar.com/avatar/${hash}?s=${size}&d=${defaultImage}`;
}
