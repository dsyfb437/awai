import { publishedEntries } from './blog';
import { countPostCharacters } from '~/features/utils/site-stats';
export async function articleStats() {
  const entries = (await publishedEntries()).filter(({ data }) => !data.password);
  return {
    posts: entries.length,
    characters: entries.reduce((sum, entry) => sum + countPostCharacters(entry.body), 0),
  };
}
