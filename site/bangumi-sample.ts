import { ui } from '~/utils/ui';
import type { UserSubjectCollection } from '~/features/types/bangumi';
import { getAsset } from '~/utils/permalinks';

// 作品 ID 链到 Bangumi。收藏状态、日期和封面属于本演示书架。
function entry(id: number, type: 1 | 2, name: string, state: 2 | 3, cover: string): UserSubjectCollection {
  const img = getAsset(cover);
  return {
    subject_id: id,
    subject_type: type,
    rate: 0,
    type: state,
    tags: [],
    ep_status: 0,
    vol_status: 0,
    updated_at: '2026-11-20T00:00:00Z',
    private: false,
    subject: {
      id,
      type,
      name,
      name_cn: name,
      short_summary: '',
      images: { large: img, common: img, medium: img, small: img, grid: img },
      volumes: 0,
      eps: 0,
      collection_total: 0,
      score: 0,
      rank: 0,
      tags: [],
    },
  };
}
export const sampleCollection = {
  tabs: [
    { id: 'anime', name: ui('动画', 'Anime'), count: 2 },
    { id: 'book', name: ui('书籍', 'Books'), count: 1 },
  ],
  entries: {
    anime: [
      entry(253, 2, ui('星际牛仔', 'Cowboy Bebop'), 2, 'media/evening.webp'),
      entry(302, 2, ui('龙猫', 'My Neighbor Totoro'), 3, 'media/notebook.webp'),
    ],
    book: [entry(9585, 1, ui('三体', 'The Three-Body Problem'), 2, 'media/notebook.webp')],
  },
};
