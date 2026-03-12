import type { SkillDefinition } from '../types';

/**
 * All skill definitions live here. Adding a new skill = one entry in this array.
 * The rest of the system picks it up automatically.
 */
export const SkillDefinitions: SkillDefinition[] = [
  { id: 'combat',      name: 'Combat',      icon: '⚔',  description: 'Melee fighting and defence',    color: 0xe74c3c },
  { id: 'ranged',      name: 'Ranged',      icon: '🏹', description: 'Bows and projectile attacks',   color: 0x27ae60 },
  { id: 'magic',       name: 'Magic',       icon: '✨', description: 'Spellcasting and enchantments', color: 0x8e44ad },
  { id: 'mining',      name: 'Mining',      icon: '⛏',  description: 'Extract ore from rocks',        color: 0x95a5a6 },
  { id: 'woodcutting', name: 'Woodcutting', icon: '🪓', description: 'Chop trees for logs',           color: 0xd35400 },
  { id: 'fishing',     name: 'Fishing',     icon: '🎣', description: 'Catch fish from water',         color: 0x2980b9 },
  { id: 'crafting',    name: 'Crafting',    icon: '🔨', description: 'Create items from materials',   color: 0xf39c12 },
  { id: 'cooking',     name: 'Cooking',     icon: '🍖', description: 'Cook food for healing',         color: 0xe67e22 },
];

/** Fast lookup by id */
export const SkillById = new Map<string, SkillDefinition>(
  SkillDefinitions.map(s => [s.id, s])
);
