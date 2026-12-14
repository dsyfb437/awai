import type { Loader } from 'astro/loaders';

// Filtering getCollection() alone still lets Astro bundle the images and
// deferred MDX modules of draft entries. Drop them before it writes its
// import maps. Only the dev server has a watcher and needs preview entries.
export function publishedContent(loader: Loader): Loader {
  return {
    ...loader,
    async load(context) {
      await loader.load(context);
      if (context.watcher) return;
      for (const [id, entry] of context.store.entries()) {
        if (entry.data.draft === true) context.store.delete(id);
      }
    },
  };
}
