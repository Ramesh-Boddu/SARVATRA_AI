export interface ProgressState {
  level: number;
  xpInCurrentLevel: number;
  xpNeededForNextLevel: number;
  percent: number;
  totalXp: number;
}

export interface ExplorerStats {
  countriesVisited?: number;
  citiesExplored?: number;
  totalDistance?: number;
  memoriesCount?: number;
}

/**
 * Calculates level, current level progress, and percentage based on total XP.
 * Uses a smooth dynamic curve where each level requires standard progressive threshold:
 * Level N requires N * 100 XP.
 */
export function getLevelAndProgress(totalXp: number): ProgressState {
  let level = 1;
  let xpNeeded = 100;
  let remainingXp = totalXp;

  while (remainingXp >= xpNeeded) {
    remainingXp -= xpNeeded;
    level++;
    xpNeeded = level * 100;
  }

  const percent = Math.min(100, Math.max(0, Math.floor((remainingXp / xpNeeded) * 100)));

  return {
    level,
    xpInCurrentLevel: remainingXp,
    xpNeededForNextLevel: xpNeeded,
    percent,
    totalXp
  };
}

/**
 * Calculates the exact cumulative XP to seed a user at a given level and percentage.
 * Allows preserving their historic Explorer Level 14 with 65% progress state.
 */
export function getCumulativeXpForLevel(level: number, percent: number): number {
  let totalXp = 0;
  for (let l = 1; l < level; l++) {
    totalXp += l * 100;
  }
  const xpNeeded = level * 100;
  totalXp += Math.floor((percent / 100) * xpNeeded);
  return totalXp;
}

/**
 * Calculates bonus XP based purely on lifetime analytics tracking metrics.
 * - Country Visited: 500 XP
 * - City Explored: 200 XP
 * - km Traveled: 0.1 XP per km (10 XP per 100km)
 * - Memory Capsule: 250 XP
 */
export function calculateStatsXp(stats: ExplorerStats | null | undefined): {
  total: number;
  countriesXp: number;
  citiesXp: number;
  distanceXp: number;
  memoriesXp: number;
} {
  const countries = stats?.countriesVisited ?? 3;
  const cities = stats?.citiesExplored ?? 8;
  const distance = stats?.totalDistance ?? 14500;
  const memoriesCount = stats?.memoriesCount ?? 0;

  const countriesXp = countries * 500;
  const citiesXp = cities * 200;
  const distanceXp = Math.floor(distance * 0.1);
  const memoriesXp = memoriesCount * 250;

  return {
    total: countriesXp + citiesXp + distanceXp + memoriesXp,
    countriesXp,
    citiesXp,
    distanceXp,
    memoriesXp
  };
}

/**
 * Dispatches a global custom event to trigger an XP gain notification and play effects.
 */
export function awardXp(amount: number, reason: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('sarvatra-award-xp', {
        detail: { amount, reason }
      })
    );
  }
}
