export function levelForXp(xp: number): { level: number; progress: number; nextLevelXp: number } {
  const xpPerLevel = 150;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const progress = (xp % xpPerLevel) / xpPerLevel;
  const nextLevelXp = level * xpPerLevel;
  return { level, progress, nextLevelXp };
}
