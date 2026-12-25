// 예: 1 like, 1,234 likes
export function formatLikes(count: number): string {
  return `${count.toLocaleString('en-US')} ${count === 1 ? 'like' : 'likes'}`;
}
