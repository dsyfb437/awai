// Copied to the official Pages build only. Visitors opt in to the gull separately.
import { I18N } from 'astrowind:config';
import type { Widgets } from '~/utils/widgets';
const en = I18N.language.startsWith('en');
export default {
  music: {
    enabled: true,
    volume: 0.45,
    tracks: [
      {
        title: en ? 'Coastal Local' : '沿海慢车',
        artist: 'Awai',
        src: '/audio/local.mp3',
        duration: 27,
        cover: '/media/evening.webp',
      },
      {
        title: en ? 'Sunday' : '星期天',
        artist: 'Awai',
        src: '/audio/sunday.mp3',
        duration: 36,
        cover: '/media/notebook.webp',
        lyrics: en ? '/audio/sunday-en.lrc' : '/audio/sunday.lrc',
      },
    ],
  },
  companion: {
    enabled: true,
    kind: 'gull',
    name: en ? 'Seagull' : '海鸥',
    messages: en ? ['Got any chips?', 'The sea is on the right.'] : ['有薯条吗？', '看海的话，坐右边。'],
    hideOnMobile: true,
    startHidden: true,
  },
} satisfies Widgets;
