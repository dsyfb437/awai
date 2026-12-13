// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />
/// <reference types="vite/client" />
/// <reference types="../vendor/integration/types.d.ts" />

// astro-icon generates a name union. Imported projects may also reference
// icon packs that are not installed, so check the registry before rendering.
declare module 'virtual:astro-icon' {
  const icons: Record<string, { icons: Record<string, unknown>; aliases?: Record<string, unknown> } | undefined>;
  export default icons;
}
