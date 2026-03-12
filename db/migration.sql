-- ============================================================
-- Realm of Frank — frankBase schema
-- Run with:
--   docker exec -i frankbase-db psql -U postgres -d postgres < ~/RealmOfFrank/db/migration.sql
-- ============================================================

-- ── Schema ──────────────────────────────────────────────────────────────────
CREATE SCHEMA IF NOT EXISTS realm_of_frank;

-- Grant PostgREST roles access to this schema
GRANT USAGE ON SCHEMA realm_of_frank TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA realm_of_frank
  GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA realm_of_frank
  GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA realm_of_frank
  GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- ── Register project in frankBase ────────────────────────────────────────────
INSERT INTO public.projects (name, ref, api_url, database_name)
VALUES (
  'Realm of Frank',
  'realm-of-frank',
  'http://localhost:8100',
  'postgres'
)
ON CONFLICT (ref) DO NOTHING;

-- ── Players ──────────────────────────────────────────────────────────────────
-- One character per FrankStation user (user_id = FrankStation UUID)
CREATE TABLE IF NOT EXISTS realm_of_frank.players (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     VARCHAR(255) UNIQUE NOT NULL,
    username    VARCHAR(50)  UNIQUE NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    last_seen   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    world_col   INT NOT NULL DEFAULT 5,
    world_row   INT NOT NULL DEFAULT 5
);

CREATE INDEX IF NOT EXISTS idx_rof_players_user ON realm_of_frank.players(user_id);

-- ── Skill definitions ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS realm_of_frank.skill_definitions (
    id          VARCHAR(50) PRIMARY KEY,
    name        VARCHAR(50) NOT NULL,
    description TEXT
);

INSERT INTO realm_of_frank.skill_definitions (id, name, description) VALUES
    ('combat',      'Combat',      'Melee fighting and defence'),
    ('ranged',      'Ranged',      'Bows and projectile attacks'),
    ('magic',       'Magic',       'Spellcasting and enchantments'),
    ('mining',      'Mining',      'Extract ore from rocks'),
    ('woodcutting', 'Woodcutting', 'Chop trees for logs'),
    ('fishing',     'Fishing',     'Catch fish from water'),
    ('crafting',    'Crafting',    'Create items from materials'),
    ('cooking',     'Cooking',     'Cook food for healing')
ON CONFLICT (id) DO NOTHING;

-- ── Player skills ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS realm_of_frank.player_skills (
    id          SERIAL PRIMARY KEY,
    player_id   UUID        NOT NULL REFERENCES realm_of_frank.players(id) ON DELETE CASCADE,
    skill_id    VARCHAR(50) NOT NULL REFERENCES realm_of_frank.skill_definitions(id),
    level       INT         NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 99),
    xp          BIGINT      NOT NULL DEFAULT 0 CHECK (xp >= 0),
    UNIQUE (player_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_rof_skills_player ON realm_of_frank.player_skills(player_id);

-- ── Inventory ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS realm_of_frank.inventory (
    id          SERIAL PRIMARY KEY,
    player_id   UUID         NOT NULL REFERENCES realm_of_frank.players(id) ON DELETE CASCADE,
    item_id     VARCHAR(100) NOT NULL,
    quantity    INT          NOT NULL DEFAULT 1 CHECK (quantity > 0),
    metadata    JSONB        NOT NULL DEFAULT '{}',
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (player_id, item_id)
);

CREATE INDEX IF NOT EXISTS idx_rof_inventory_player ON realm_of_frank.inventory(player_id);

-- ── Helper function: init skills for a new player ────────────────────────────
CREATE OR REPLACE FUNCTION realm_of_frank.init_player_skills(p_player_id UUID)
RETURNS VOID AS $$
BEGIN
    INSERT INTO realm_of_frank.player_skills (player_id, skill_id)
    SELECT p_player_id, id FROM realm_of_frank.skill_definitions
    ON CONFLICT DO NOTHING;
END;
$$ LANGUAGE plpgsql;

-- ── Grant table-level permissions (existing tables) ──────────────────────────
GRANT ALL ON ALL TABLES    IN SCHEMA realm_of_frank TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA realm_of_frank TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES  IN SCHEMA realm_of_frank TO anon, authenticated, service_role;
