import * as postService from '@/lib/services/post';

import sitemap from './sitemap';

const posts = [
  {
    slug: 'monthly-2026-12',
    title: '26년 12월',
    description: '월간 후론트',
    date: '2026-12-08T09:00:00.000Z',
  },
  {
    slug: 'react-19',
    title: 'React 19 둘러보기',
    description: 'React 192% 활용하기',
    date: '2025-08-19T00:00:00.000Z',
    lastModified: '2025-09-01T00:00:00.000Z',
  },
];

describe('post sitemap', () => {
  beforeEach(() => {
    vi.spyOn(postService, 'getAllPosts').mockResolvedValue(posts);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should list every post url for the first sitemap id', async () => {
    const entries = await sitemap({ id: Promise.resolve('0') });

    expect(entries).toEqual([
      {
        url: 'https://blog.styleli.sh/post/monthly-2026-12',
        lastModified: new Date('2026-12-08T09:00:00.000Z'),
      },
      {
        url: 'https://blog.styleli.sh/post/react-19',
        lastModified: new Date('2025-09-01T00:00:00.000Z'),
      },
    ]);
  });
});
