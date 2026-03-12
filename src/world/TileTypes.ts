export enum TileType {
  GRASS  = 0,
  DIRT   = 1,
  ROAD   = 2,
  WATER  = 3,
  TREE   = 4,
  ROCK   = 5,
  SWAMP  = 6,
  SAND   = 7,
}

// Hex colors for each tile (prototype — no sprites yet)
export const TILE_COLORS: Record<TileType, number> = {
  [TileType.GRASS]: 0x3a6b3a,
  [TileType.DIRT]:  0x8b6220,
  [TileType.ROAD]:  0xb8a898,
  [TileType.WATER]: 0x1a4a6e,
  [TileType.TREE]:  0x1d4d28,
  [TileType.ROCK]:  0x5a5e5e,
  [TileType.SWAMP]: 0x4a3828,
  [TileType.SAND]:  0xd4c490,
};

// Border/detail colors (slightly darker)
export const TILE_BORDER_COLORS: Record<TileType, number> = {
  [TileType.GRASS]: 0x2d5a2d,
  [TileType.DIRT]:  0x7a5510,
  [TileType.ROAD]:  0xa09080,
  [TileType.WATER]: 0x123858,
  [TileType.TREE]:  0x143820,
  [TileType.ROCK]:  0x404444,
  [TileType.SWAMP]: 0x38281a,
  [TileType.SAND]:  0xc4b478,
};

// Movement cost per tile. null = impassable.
export const TILE_WEIGHTS: Record<TileType, number | null> = {
  [TileType.GRASS]: 1.0,
  [TileType.DIRT]:  1.5,
  [TileType.ROAD]:  0.5,   // roads are fast
  [TileType.WATER]: null,  // impassable
  [TileType.TREE]:  null,  // impassable
  [TileType.ROCK]:  null,  // impassable
  [TileType.SWAMP]: 3.0,   // very slow
  [TileType.SAND]:  1.2,
};

export const TILE_NAMES: Record<TileType, string> = {
  [TileType.GRASS]: 'Grassland',
  [TileType.DIRT]:  'Dirt Path',
  [TileType.ROAD]:  'Stone Road',
  [TileType.WATER]: 'Water',
  [TileType.TREE]:  'Forest',
  [TileType.ROCK]:  'Rock',
  [TileType.SWAMP]: 'Swamp',
  [TileType.SAND]:  'Sand',
};

export const TILE_SPEED_LABELS: Record<TileType, string> = {
  [TileType.GRASS]: '100% speed',
  [TileType.DIRT]:  '67% speed',
  [TileType.ROAD]:  '200% speed',
  [TileType.WATER]: 'impassable',
  [TileType.TREE]:  'impassable',
  [TileType.ROCK]:  'impassable',
  [TileType.SWAMP]: '33% speed',
  [TileType.SAND]:  '83% speed',
};
