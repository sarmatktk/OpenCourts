-- Prepared locally only. Apply after the separately reviewed 0045 schedule schema.
-- Existing identifiers, memberships, history and immutable schedule JSON are retained.
ALTER TABLE games ADD COLUMN sport TEXT NOT NULL DEFAULT 'tennis' CHECK(sport IN ('tennis','pickleball'));
ALTER TABLE tennis_groups ADD COLUMN sport TEXT NOT NULL DEFAULT 'tennis' CHECK(sport IN ('tennis','pickleball'));
CREATE INDEX games_sport_discovery ON games(sport,status,starts_at,id);
CREATE INDEX groups_sport_discovery ON tennis_groups(sport,status,id);
CREATE TABLE player_sport_preferences (
 player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 sport TEXT NOT NULL CHECK(sport='pickleball'),
 skill_level TEXT NOT NULL DEFAULT 'unspecified' CHECK(skill_level IN ('unspecified','beginner','intermediate','advanced')),
 discoverable INTEGER NOT NULL DEFAULT 0 CHECK(discoverable IN (0,1)),
 PRIMARY KEY(player_id,sport)
);
-- Tennis remains in legacy profile columns. No pickleball consent is backfilled.
CREATE TABLE court_sports (
 osm_type TEXT NOT NULL, osm_id INTEGER NOT NULL,
 sport TEXT NOT NULL CHECK(sport IN ('tennis','pickleball')),
 court_count INTEGER CHECK(court_count IS NULL OR (typeof(court_count)='integer' AND court_count>0)),
 PRIMARY KEY(osm_type,osm_id,sport),
 FOREIGN KEY(osm_type,osm_id) REFERENCES tennis_courts(osm_type,osm_id) ON DELETE CASCADE
);
INSERT OR IGNORE INTO court_sports(osm_type,osm_id,sport)
 SELECT osm_type,osm_id,'tennis' FROM tennis_courts WHERE instr(';'||replace(COALESCE(json_extract(tags_json,'$.sport'),''),' ','')||';',';tennis;')>0;
INSERT OR IGNORE INTO court_sports(osm_type,osm_id,sport)
 SELECT osm_type,osm_id,'pickleball' FROM tennis_courts WHERE instr(';'||replace(COALESCE(json_extract(tags_json,'$.sport'),''),' ','')||';',';pickleball;')>0;
CREATE TRIGGER games_sport_immutable BEFORE UPDATE OF sport ON games WHEN NEW.sport!=OLD.sport BEGIN
 SELECT RAISE(ABORT,'game sport is immutable'); END;
CREATE TRIGGER groups_sport_immutable BEFORE UPDATE OF sport ON tennis_groups WHEN NEW.sport!=OLD.sport BEGIN
 SELECT RAISE(ABORT,'group sport is immutable'); END;
CREATE TRIGGER games_group_sport_guard BEFORE INSERT ON games WHEN NEW.group_id IS NOT NULL BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM tennis_groups WHERE id=NEW.group_id AND sport!=NEW.sport)
 THEN RAISE(ABORT,'game and group sport mismatch') END; END;
CREATE TRIGGER games_series_sport_guard BEFORE INSERT ON games WHEN NEW.series_id IS NOT NULL BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM games WHERE series_id=NEW.series_id AND sport!=NEW.sport)
 OR EXISTS(SELECT 1 FROM game_schedule_series WHERE series_id=NEW.series_id AND COALESCE(json_extract(template_json,'$.sport'),'tennis')!=NEW.sport)
 THEN RAISE(ABORT,'series sport mismatch') END; END;
-- Do not rewrite existing template_json: 0045 explicitly forbids that mutation.

CREATE TRIGGER games_group_sport_update_guard BEFORE UPDATE OF group_id ON games WHEN NEW.group_id IS NOT NULL BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM tennis_groups WHERE id=NEW.group_id AND sport!=NEW.sport)
 THEN RAISE(ABORT,'game and group sport mismatch') END; END;
