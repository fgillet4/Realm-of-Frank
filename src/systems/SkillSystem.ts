import { EventBus, Events } from '../events/EventBus';
import { SkillDefinitions } from '../skills/SkillRegistry';
import type { SkillState } from '../types';

/**
 * RuneScape-style XP formula.
 * Total XP required to reach a given level.
 */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  let total = 0;
  for (let l = 1; l < level; l++) {
    total += Math.floor(l + 300 * Math.pow(2, l / 7));
  }
  return Math.floor(total / 4);
}

export function levelForXP(xp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  return Math.min(level, 99);
}

/**
 * Manages all skill XP and levels for a single player.
 * Emits Events.SKILL_XP_GAINED and Events.SKILL_LEVELED_UP via EventBus.
 */
export class SkillSystem {
  private skills = new Map<string, SkillState>();

  constructor() {
    for (const def of SkillDefinitions) {
      this.skills.set(def.id, {
        id: def.id,
        name: def.name,
        icon: def.icon,
        level: 1,
        xp: 0,
        xpToNext: xpForLevel(2),
      });
    }
  }

  gainXP(skillId: string, amount: number): void {
    const skill = this.skills.get(skillId);
    if (!skill) return;

    skill.xp += amount;

    // Check for level-ups
    while (skill.level < 99 && skill.xp >= xpForLevel(skill.level + 1)) {
      skill.level++;
      skill.xpToNext = xpForLevel(skill.level + 1);
      EventBus.emit(Events.SKILL_LEVELED_UP, { skillId, newLevel: skill.level });
    }

    EventBus.emit(Events.SKILL_XP_GAINED, { skillId, amount, state: { ...skill } });
  }

  getSkill(skillId: string): SkillState | undefined {
    return this.skills.get(skillId);
  }

  getAllSkills(): SkillState[] {
    return Array.from(this.skills.values());
  }

  /** XP progress within the current level as 0–1 */
  getLevelProgress(skillId: string): number {
    const skill = this.skills.get(skillId);
    if (!skill) return 0;
    const prevXP = xpForLevel(skill.level);
    const nextXP = xpForLevel(skill.level + 1);
    return (skill.xp - prevXP) / (nextXP - prevXP);
  }
}
