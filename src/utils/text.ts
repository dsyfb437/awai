/** Shorten a description at a word boundary and mark the cut with an ellipsis. */
export const truncateAtWord = (text = '', limit = 155): string => {
  const characters = Array.from(text);
  if (characters.length <= limit) return text;
  const prefix = characters.slice(0, limit - 1);
  const lastSpace = prefix.lastIndexOf(' ');
  const end = lastSpace > limit / 2 ? lastSpace : prefix.length;
  const excerpt = prefix.slice(0, end).join('');
  return `${excerpt.replace(/[\s,;:.，、；：]+$/, '')}…`;
};
