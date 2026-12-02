export const leetcodeProblems = [
  { slug: 'two-sum', title: 'Two Sum', difficulty: 'Easy', topic: 'Array / Hash map' },
  { slug: 'valid-parentheses', title: 'Valid Parentheses', difficulty: 'Easy', topic: 'Stack' },
  { slug: 'binary-search', title: 'Binary Search', difficulty: 'Easy', topic: 'Binary search' },
  { slug: 'merge-two-sorted-lists', title: 'Merge Two Sorted Lists', difficulty: 'Easy', topic: 'Linked list' },
  { slug: 'best-time-to-buy-and-sell-stock', title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', topic: 'Array' },
  { slug: 'longest-substring-without-repeating-characters', title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', topic: 'Sliding window' },
  { slug: 'number-of-islands', title: 'Number of Islands', difficulty: 'Medium', topic: 'Graph / DFS' },
  { slug: 'coin-change', title: 'Coin Change', difficulty: 'Medium', topic: 'Dynamic programming' },
  { slug: 'merge-k-sorted-lists', title: 'Merge k Sorted Lists', difficulty: 'Hard', topic: 'Heap / Linked list' },
] as const;

export function parseLeetcodeProgress(raw: string | null): Set<string> {
  try {
    const value: unknown = JSON.parse(raw ?? 'null');
    if (!value || typeof value !== 'object' || !('version' in value) || value.version !== 1 || !('solved' in value) || !Array.isArray(value.solved)) return new Set();
    const known = new Set<string>(leetcodeProblems.map(p => p.slug));
    return new Set(value.solved.filter((id): id is string => typeof id === 'string' && known.has(id)));
  } catch { return new Set(); }
}
