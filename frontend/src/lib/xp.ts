export function levelForXp(xp: number): { level: number; progress: number; nextLevelXp: number } {
  const xpPerLevel = 150;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const progress = (xp % xpPerLevel) / xpPerLevel;
  const nextLevelXp = level * xpPerLevel;
  return { level, progress, nextLevelXp };
}

// Loyalty perk: higher-level travelers get a booking discount, 2% per level, capped at 20%.
export function discountPercentForLevel(level: number): number {
  return Math.min(level * 2, 20);
}

export function applyLevelDiscount(originalPrice: number, xp: number): { totalPrice: number; discountPercent: number } {
  const { level } = levelForXp(xp);
  const discountPercent = discountPercentForLevel(level);
  const totalPrice = Math.round(originalPrice * (1 - discountPercent / 100));
  return { totalPrice, discountPercent };
}
