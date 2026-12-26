// Workers run in their own realm. Use the guide language for instructions,
// independently of the interface language chosen for the downloaded site.
let useEnglish = typeof document !== 'undefined' && /^en(?:-|$)/i.test(document.documentElement.lang);
export const isEnglish = () => useEnglish;
export function setEnglish(value: boolean) {
  useEnglish = value;
}
export const copyText = (zh: string, en: string) => (useEnglish ? en : zh);
