// import { prisma } from '../../lib/prisma';
// import type { UserBlockContext } from '../context.types';

// export async function resolveBlockContext(
//   viewerId: string,
//   targetIds: string[],
// ) {
//   const map = new Map<string, UserBlockContext>();
//   if (targetIds.length === 0) return map;

//   const records = await prisma.block.findMany({
//     where: {
//       OR: [
//         { blockerId: viewerId, blockedId: { in: targetIds } },
//         { blockerId: { in: targetIds }, blockedId: viewerId },
//       ],
//     },
//     select: { blockerId: true, blockedId: true },
//   });

//   const blockedByViewer = new Set<string>();
//   const blockedViewer = new Set<string>();

//   for (const r of records) {
//     if (r.blockerId === viewerId) blockedByViewer.add(r.blockedId);
//     else blockedViewer.add(r.blockerId);
//   }

//   for (const id of targetIds) {
//     map.set(id, {
//       isBlocked: blockedByViewer.has(id),
//       isBlockedBy: blockedViewer.has(id),
//     });
//   }

//   return map;
// }
