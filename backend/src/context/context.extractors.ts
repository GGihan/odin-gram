export function extractPostContextIds(
  posts: Array<{
    id: string;
    authorId: string;
    comments?: Array<{ id: string; authorId: string }>;
  }>,
) {
  const postIds: string[] = [];
  const commentIds: string[] = [];
  const userIds = new Set<string>();

  for (const post of posts) {
    postIds.push(post.id);
    userIds.add(post.authorId);

    if (post.comments) {
      for (const comment of post.comments) {
        commentIds.push(comment.id);
        userIds.add(comment.authorId);
      }
    }
  }

  return {
    postIds,
    commentIds,
    userIds: Array.from(userIds),
  };
}
