import type { MetadataRoute } from 'next';

import { getAllPosts } from '@/lib/services/post';

export function generateSitemaps() {
  return [{ id: 0 }];
}

export default async function sitemap(props: {
  id: Promise<string>;
}): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  const postList = await getAllPosts();

  const start = id * 50000;
  const end = start + 50000;

  return postList.slice(start, end).map((post) => ({
    url: `https://blog.styleli.sh/post/${post.slug}`,
    lastModified: new Date(post.lastModified ?? post.date),
  }));
}
