import { publishedEntries } from '~/utils/blog';
import { getPostExcerpt } from '~/utils/post-excerpt';
export async function GET() {
  const posts = (await publishedEntries()).sort((a, b) => +b.data.published - +a.data.published);
  return Response.json(
    await Promise.all(
      posts.map(async (post) => ({
        id: post.id,
        title: post.data.title,
        description: await getPostExcerpt(post),
        published: +post.data.published,
        category: post.data.category || '',
        password: !!post.data.password,
      }))
    )
  );
}
