import type { APIContext } from 'astro';
import { serveFeed } from '~/utils/serve-feed';
export function GET({ site }: APIContext) {
  return serveFeed(site, 'atom');
}
