/** Grid coordinate — col = x-axis, row = y-axis */
export interface GridPos {
  col: number;
  row: number;
}

/** A single player's snapshot of their skill states */
export interface SkillState {
  id: string;
  name: string;
  icon: string;
  level: number;
  xp: number;
  xpToNext: number;
}

/** Skill metadata (static definition, not per-player) */
export interface SkillDefinition {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: number;
}

/** Entity base data shared across all game objects */
export interface EntityData {
  id: string;
  col: number;
  row: number;
}
