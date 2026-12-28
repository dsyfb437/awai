export type FriendOrder = boolean | 'build' | 'daily' | 'visit';

export interface DirectoryItem {
  title: string;
  url: string;
  description: string;
  group?: string;
  tags?: string[];
  avatar?: string;
  weight?: number;
  hidden?: boolean;
  keywords?: string[];
}

// The site owns sections.ts. A site upgraded from 1.7 can still pass only
// group and the original boolean shuffleFriends setting.
export interface DirectorySettings {
  friends: DirectoryItem[];
  booknav: DirectoryItem[];
  shuffleFriends?: FriendOrder;
  friendCategories?: boolean | string[];
  friendColumns?: 2 | 3;
}

export function directoryEntries(
  source: DirectoryItem[],
  order: FriendOrder = false,
  categories: boolean | string[] = true
) {
  if (![true, false, 'build', 'daily', 'visit'].includes(order)) {
    throw new Error("shuffleFriends 只支持 false、true、'build'、'daily' 或 'visit'。");
  }
  const items = source
    .filter((item) => !item.hidden)
    .map((item) => {
      const labels = [item.group, ...(item.tags ?? [])].map((name) => name?.trim() || '').filter(Boolean);
      return { ...item, tags: [...new Set(labels)], weight: item.weight ?? 0 };
    });
  const names = new Set(items.flatMap((item) => item.tags));
  const preferred = Array.isArray(categories) ? categories.map((name) => name.trim()) : [];
  const choices = categories === false ? [] : [...new Set([...preferred, ...names])].filter((name) => names.has(name));
  // Build the filter bar first so neither weights nor shuffling move the buttons.
  if (order === true || order === 'build') {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
  }
  items.sort((a, b) => b.weight - a.weight);
  const clientOrder = order === 'daily' || order === 'visit' ? order : undefined;
  return { items, choices, clientOrder };
}
