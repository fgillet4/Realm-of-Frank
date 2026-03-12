import Phaser from 'phaser';

/**
 * Global event bus — the single communication channel between all systems.
 * Systems emit events here; other systems subscribe. No direct references needed.
 */
export const EventBus = new Phaser.Events.EventEmitter();

/** All event names in one place — prevents typo bugs everywhere. */
export const Events = {
  // Input
  TILE_CLICKED:     'input:tile_clicked',    // { col, row } — user clicked a world tile
  TILE_HOVERED:     'input:tile_hovered',    // { col, row } | null

  // Movement
  PATH_SET:         'movement:path_set',     // GridPos[]
  PATH_CLEARED:     'movement:path_cleared',
  PLAYER_MOVED:     'movement:player_moved', // { col, row } — tile step completed
  PLAYER_ARRIVED:   'movement:player_arrived', // GridPos — final destination reached

  // Skills
  SKILL_XP_GAINED:  'skill:xp_gained',      // { skillId, amount, state: SkillState }
  SKILL_LEVELED_UP: 'skill:leveled_up',      // { skillId, newLevel }

  // World
  SCENE_READY:      'scene:ready',           // { sceneName }
} as const;

export type EventKey = typeof Events[keyof typeof Events];
