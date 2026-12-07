-- Metadata/lifecycle candidate: no backfill of legacy games, labels or chat.
-- Replaces the player-delete transfer trigger; all other old schema is retained.
-- Routes must remain gated until transactional authorization/CAS writes are ready.
CREATE TABLE game_schedule_series (
 series_id TEXT PRIMARY KEY NOT NULL,
 organizer_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 version INTEGER NOT NULL CHECK(typeof(version)='integer' AND version BETWEEN 1 AND 9007199254740991),
 status TEXT NOT NULL CHECK(status IN ('active','closed')),
 origin_local_date TEXT NOT NULL CHECK(length(origin_local_date)=10 AND date(origin_local_date) IS NOT NULL AND date(origin_local_date)=origin_local_date),
 start_time TEXT NOT NULL CHECK(length(start_time)=5 AND start_time GLOB '[0-2][0-9]:[0-5][0-9]' AND start_time<'24:00'),
 time_zone TEXT NOT NULL CHECK(length(time_zone) BETWEEN 1 AND 100),
 duration_minutes INTEGER NOT NULL CHECK(typeof(duration_minutes)='integer' AND duration_minutes BETWEEN 1 AND 1440),
 weekdays_mask INTEGER NOT NULL CHECK(typeof(weekdays_mask)='integer' AND weekdays_mask BETWEEN 0 AND 127),
 covered_weeks INTEGER NOT NULL CHECK(typeof(covered_weeks)='integer' AND covered_weeks BETWEEN 1 AND 521722),
 coverage_end_local_date TEXT NOT NULL,
 last_ordinal INTEGER NOT NULL CHECK(typeof(last_ordinal)='integer' AND last_ordinal BETWEEN 1 AND 9007199254740991),
 -- Validated, versioned creation defaults; never infer defaults from a moved game.
 template_json TEXT NOT NULL CHECK(json_valid(template_json) AND json_type(template_json)='object'),
 created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL,
 CHECK(status='closed' OR weekdays_mask>0),
 CHECK(date(origin_local_date,'+'||(covered_weeks*7)||' days') IS NOT NULL AND coverage_end_local_date=date(origin_local_date,'+'||(covered_weeks*7)||' days'))
);
CREATE INDEX game_schedule_owner ON game_schedule_series(organizer_id,status);

CREATE TABLE game_schedule_occurrences (
 game_id TEXT PRIMARY KEY NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 series_id TEXT NOT NULL REFERENCES game_schedule_series(series_id) ON DELETE CASCADE,
 ordinal INTEGER NOT NULL CHECK(typeof(ordinal)='integer' AND ordinal BETWEEN 1 AND 9007199254740991),
 original_week INTEGER NOT NULL CHECK(typeof(original_week)='integer' AND original_week>=1),
 original_weekday INTEGER NOT NULL CHECK(typeof(original_weekday)='integer' AND original_weekday BETWEEN 1 AND 7),
 original_local_date TEXT NOT NULL,
 UNIQUE(series_id,ordinal),
 UNIQUE(series_id,original_local_date)
);
CREATE INDEX game_schedule_weekday ON game_schedule_occurrences(series_id,original_weekday,ordinal);
CREATE TRIGGER game_schedule_occurrence_guard BEFORE INSERT ON game_schedule_occurrences BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM games g JOIN game_schedule_series s ON s.series_id=NEW.series_id
  WHERE g.id=NEW.game_id AND g.series_id=s.series_id AND g.organizer_id=s.organizer_id
   -- Reviewed legacy adoption may retain its original 1..12 labels unchanged.
   AND (g.series_week IS NULL OR g.series_week=NEW.original_week)
   AND NEW.ordinal<=s.last_ordinal AND NEW.original_week<=s.covered_weeks
   AND NEW.original_local_date>=s.origin_local_date AND NEW.original_local_date<s.coverage_end_local_date
   AND date(NEW.original_local_date)=NEW.original_local_date
   AND ((CAST(strftime('%w',NEW.original_local_date) AS INTEGER)+6)%7)+1=NEW.original_weekday
   AND CAST((julianday(NEW.original_local_date)-julianday(s.origin_local_date))/7 AS INTEGER)+1=NEW.original_week
 ) THEN RAISE(ABORT,'invalid original schedule identity') END;
END;
CREATE TRIGGER game_schedule_occurrence_immutable BEFORE UPDATE ON game_schedule_occurrences BEGIN
 SELECT RAISE(ABORT,'original schedule identity is immutable');
END;

-- Every metadata mutation consumes one revision. The future route must CAS the
-- header and write its games, operation and notifications in the same D1 batch.
CREATE TRIGGER game_schedule_revision_guard BEFORE UPDATE ON game_schedule_series BEGIN
 SELECT CASE WHEN NEW.version!=OLD.version+1
  OR NEW.series_id!=OLD.series_id
  OR (NEW.organizer_id!=OLD.organizer_id AND NOT EXISTS (
   SELECT 1 FROM game_schedule_transfer_context c WHERE c.series_id=OLD.series_id
    AND c.previous_organizer_id=OLD.organizer_id AND c.organizer_id=NEW.organizer_id
    AND NEW.updated_at=c.created_at
  ))
  OR NEW.origin_local_date!=OLD.origin_local_date OR NEW.start_time!=OLD.start_time
  OR NEW.time_zone!=OLD.time_zone OR NEW.duration_minutes!=OLD.duration_minutes
  OR NEW.template_json!=OLD.template_json OR NEW.created_at!=OLD.created_at
  OR NEW.covered_weeks<OLD.covered_weeks OR NEW.last_ordinal<OLD.last_ordinal
  OR (NEW.weekdays_mask | OLD.weekdays_mask)!=OLD.weekdays_mask
  OR (OLD.status='closed' AND NEW.status!='closed')
 THEN RAISE(ABORT,'invalid schedule revision') END;
END;

CREATE TABLE game_schedule_operations (
 id TEXT PRIMARY KEY NOT NULL,
 series_id TEXT NOT NULL REFERENCES game_schedule_series(series_id) ON DELETE CASCADE,
 actor_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 request_id TEXT NOT NULL,
 request_hash TEXT NOT NULL,
 plan_hash TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('create','extend','cancel_single','stop_weekday','close','adopt','group_archive','owner_transfer','reschedule_single','reschedule_weekday','reschedule_future')),
 expected_version INTEGER NOT NULL CHECK(typeof(expected_version)='integer' AND expected_version>=0),
 result_version INTEGER NOT NULL CHECK(typeof(result_version)='integer' AND result_version=expected_version+1),
 result_json TEXT NOT NULL CHECK(json_valid(result_json) AND json_type(result_json)='object'),
 created_at INTEGER NOT NULL,
 UNIQUE(actor_id,request_id),
 UNIQUE(series_id,result_version)
);
CREATE TRIGGER game_schedule_operation_guard BEFORE INSERT ON game_schedule_operations BEGIN
 SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM game_schedule_series s WHERE s.series_id=NEW.series_id AND s.version=NEW.result_version)
 THEN RAISE(ABORT,'schedule operation revision mismatch') END;
END;
CREATE TRIGGER game_schedule_operation_immutable BEFORE UPDATE ON game_schedule_operations BEGIN
 SELECT RAISE(ABORT,'schedule operation is immutable');
END;


-- Short-lived authority exists only within the same batch as a revision-bound
-- operation and its immutable targets. It is removed before committing.
CREATE TABLE game_schedule_management_context (
 id INTEGER PRIMARY KEY CHECK(id=1),
 operation_id TEXT NOT NULL REFERENCES game_schedule_operations(id) ON DELETE CASCADE,
 session_hash TEXT NOT NULL,
 phase TEXT NOT NULL DEFAULT 'stage' CHECK(phase IN ('stage','apply'))
);
CREATE TABLE game_schedule_cancel_targets (
 operation_id TEXT NOT NULL REFERENCES game_schedule_operations(id) ON DELETE CASCADE,
 game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 expected_version INTEGER NOT NULL,
 PRIMARY KEY(operation_id,game_id)
);
CREATE TRIGGER game_schedule_management_context_guard BEFORE INSERT ON game_schedule_management_context BEGIN
 SELECT CASE WHEN NEW.phase!='stage' THEN RAISE(ABORT,'invalid management phase') END;
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM game_schedule_operations o JOIN game_schedule_series s ON s.series_id=o.series_id
  JOIN games g ON g.id=json_extract(o.result_json,'$.anchorId') AND g.series_id=s.series_id AND g.organizer_id=s.organizer_id
  JOIN game_schedule_occurrences anchor ON anchor.game_id=g.id AND anchor.series_id=s.series_id
   AND anchor.ordinal=json_extract(o.result_json,'$.fromOrdinal') AND anchor.original_weekday=json_extract(o.result_json,'$.originalWeekday')
  JOIN players owner ON owner.id=g.organizer_id AND owner.status='active'
  JOIN auth_sessions a ON a.player_id=o.actor_id AND a.token_hash=NEW.session_hash
  JOIN players p ON p.id=a.player_id AND p.status='active'
  WHERE o.id=NEW.operation_id AND o.kind IN ('cancel_single','stop_weekday','close','reschedule_single','reschedule_weekday','reschedule_future') AND o.result_version=s.version
   AND (o.kind!='stop_weekday' OR (s.weekdays_mask & (1 << (anchor.original_weekday-1)))=0)
   AND (o.kind!='close' OR s.status='closed')
   AND a.revoked_at IS NULL AND a.expires_at>o.created_at
   AND ((g.visibility!='group' AND g.organizer_id=o.actor_id) OR (g.visibility='group' AND EXISTS(
    SELECT 1 FROM tennis_groups t JOIN group_memberships m ON m.group_id=t.id
    WHERE t.id=g.group_id AND t.status='active' AND m.player_id=o.actor_id AND m.status='active'
     AND (t.owner_id=m.player_id OR COALESCE(m.assigned_role,m.role)='coowner'
      OR (g.organizer_id=m.player_id AND COALESCE(m.assigned_role,m.role)='organizer')))))
 ) THEN RAISE(ABORT,'schedule authority changed') END;
END;
CREATE TRIGGER game_schedule_cancel_target_guard BEFORE INSERT ON game_schedule_cancel_targets BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM game_schedule_management_context c JOIN game_schedule_operations o ON o.id=c.operation_id
  JOIN game_schedule_series s ON s.series_id=o.series_id AND s.version=o.result_version
  JOIN games g ON g.id=NEW.game_id AND g.series_id=s.series_id AND g.organizer_id=s.organizer_id
  JOIN game_schedule_occurrences m ON m.game_id=g.id AND m.series_id=s.series_id
  JOIN auth_sessions a ON a.player_id=o.actor_id AND a.token_hash=c.session_hash
  JOIN players p ON p.id=o.actor_id AND p.status='active'
  WHERE c.id=1 AND o.id=NEW.operation_id AND g.version=NEW.expected_version
   AND g.status='scheduled' AND g.starts_at>o.created_at AND a.revoked_at IS NULL AND a.expires_at>o.created_at
   AND ((o.kind='cancel_single' AND g.id=json_extract(o.result_json,'$.anchorId'))
    OR (o.kind='stop_weekday' AND m.ordinal>=json_extract(o.result_json,'$.fromOrdinal') AND m.original_weekday=json_extract(o.result_json,'$.originalWeekday'))
    OR (o.kind='close' AND m.ordinal>=json_extract(o.result_json,'$.fromOrdinal')))
   AND ((g.visibility!='group' AND g.organizer_id=o.actor_id) OR (g.visibility='group' AND EXISTS(
    SELECT 1 FROM tennis_groups t JOIN group_memberships gm ON gm.group_id=t.id
    WHERE t.id=g.group_id AND t.status='active' AND gm.player_id=o.actor_id AND gm.status='active'
     AND (t.owner_id=gm.player_id OR COALESCE(gm.assigned_role,gm.role)='coowner'
      OR (g.organizer_id=gm.player_id AND COALESCE(gm.assigned_role,gm.role)='organizer')))))
 ) THEN RAISE(ABORT,'schedule target changed') END;
END;
CREATE TRIGGER game_schedule_cancel_target_apply AFTER INSERT ON game_schedule_cancel_targets BEGIN
 UPDATE games SET status='cancelled',version=version+1,
  series_exception=CASE WHEN (SELECT kind FROM game_schedule_operations WHERE id=NEW.operation_id)='cancel_single' THEN 1 ELSE series_exception END,
  updated_at=(SELECT created_at FROM game_schedule_operations WHERE id=NEW.operation_id)
 WHERE id=NEW.game_id;
END;
CREATE TRIGGER game_schedule_cancel_target_immutable BEFORE UPDATE ON game_schedule_cancel_targets BEGIN
 SELECT RAISE(ABORT,'schedule cancellation target is immutable');
END;

-- Protect both modern and adopted records, including an old request authorized
-- before adoption. Only a matching in-batch cancellation target can consume it.
CREATE TRIGGER game_schedule_adopted_legacy_write_guard
BEFORE UPDATE OF starts_at,ends_at,status,version,organizer_id ON games
WHEN EXISTS(SELECT 1 FROM game_schedule_series s WHERE s.series_id=OLD.series_id)
 AND (NEW.starts_at!=OLD.starts_at OR NEW.ends_at!=OLD.ends_at OR NEW.status!=OLD.status OR NEW.version!=OLD.version OR NEW.organizer_id!=OLD.organizer_id)
 AND NOT EXISTS (
  SELECT 1 FROM game_schedule_management_context c JOIN game_schedule_operations o ON o.id=c.operation_id
  JOIN game_schedule_series s ON s.series_id=o.series_id AND s.version=o.result_version
  JOIN game_schedule_reschedule_targets t ON t.operation_id=o.id AND t.game_id=OLD.id AND t.expected_version=OLD.version
  WHERE c.id=1 AND s.series_id=OLD.series_id AND (o.kind='reschedule_single' OR (o.kind IN ('reschedule_weekday','reschedule_future') AND c.phase='apply'))
   AND OLD.status='scheduled' AND NEW.status=OLD.status AND NEW.organizer_id=OLD.organizer_id
   AND NEW.version=OLD.version+1 AND NEW.series_exception=CASE WHEN o.kind='reschedule_single' THEN 1 ELSE 0 END
   AND NEW.starts_at=t.starts_at AND NEW.ends_at=t.ends_at AND NEW.updated_at=o.created_at
 )
 AND NOT EXISTS (
  SELECT 1 FROM game_schedule_transfer_context c JOIN game_schedule_operations o ON o.id=c.operation_id
  JOIN game_schedule_series s ON s.series_id=c.series_id AND s.version=o.result_version
  WHERE c.series_id=OLD.series_id AND o.series_id=s.series_id AND o.kind='owner_transfer'
   AND OLD.visibility='group' AND OLD.group_id=c.group_id
   AND OLD.organizer_id=c.previous_organizer_id AND NEW.organizer_id=c.organizer_id
   AND NEW.organizer_id=s.organizer_id AND NEW.version=OLD.version+1
   AND NEW.status=OLD.status AND NEW.starts_at=OLD.starts_at AND NEW.ends_at=OLD.ends_at
   AND NEW.series_exception=OLD.series_exception AND NEW.updated_at=c.created_at
 )
 AND NOT EXISTS (
  SELECT 1 FROM game_schedule_archive_context c JOIN game_schedule_operations o ON o.id=c.operation_id
  JOIN game_schedule_series s ON s.series_id=o.series_id AND s.version=o.result_version
  JOIN tennis_groups t ON t.id=c.group_id
  WHERE s.series_id=OLD.series_id AND o.kind='group_archive' AND s.status='closed'
   AND OLD.visibility='group' AND OLD.group_id=t.id AND t.status='active'
   AND OLD.status='scheduled' AND OLD.starts_at>o.created_at
   AND NEW.status='cancelled' AND NEW.version=OLD.version+1
   AND NEW.starts_at=OLD.starts_at AND NEW.ends_at=OLD.ends_at
   AND NEW.organizer_id=OLD.organizer_id AND NEW.updated_at=o.created_at
 )
 AND NOT EXISTS (
  SELECT 1 FROM game_schedule_management_context c JOIN game_schedule_operations o ON o.id=c.operation_id
  JOIN game_schedule_series s ON s.series_id=o.series_id AND s.version=o.result_version
  JOIN game_schedule_cancel_targets t ON t.operation_id=o.id AND t.game_id=OLD.id AND t.expected_version=OLD.version
  WHERE c.id=1 AND s.series_id=OLD.series_id AND o.kind IN ('cancel_single','stop_weekday','close')
   AND OLD.status='scheduled' AND NEW.status='cancelled' AND NEW.version=OLD.version+1
   AND NEW.starts_at=OLD.starts_at AND NEW.ends_at=OLD.ends_at AND NEW.organizer_id=OLD.organizer_id AND NEW.updated_at=o.created_at
 )
BEGIN SELECT RAISE(ABORT,'adopted schedule requires revision-aware management'); END;


-- This context exists only while the BEFORE archive trigger runs. Preserve the
-- legacy AFTER trigger: it still handles standalone and unadopted group games.
CREATE TABLE game_schedule_archive_context (
 series_id TEXT PRIMARY KEY NOT NULL REFERENCES game_schedule_series(series_id) ON DELETE CASCADE,
 group_id TEXT NOT NULL REFERENCES tennis_groups(id) ON DELETE CASCADE,
 operation_id TEXT NOT NULL UNIQUE REFERENCES game_schedule_operations(id) ON DELETE CASCADE
);
CREATE TRIGGER game_schedule_archive_context_guard BEFORE INSERT ON game_schedule_archive_context BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM game_schedule_operations o JOIN game_schedule_series s ON s.series_id=o.series_id
  JOIN tennis_groups t ON t.id=NEW.group_id
  WHERE o.id=NEW.operation_id AND s.series_id=NEW.series_id AND o.kind='group_archive'
   AND o.result_version=s.version AND s.status='closed' AND s.updated_at=o.created_at
   AND json_extract(s.template_json,'$.visibility')='group'
   AND json_extract(s.template_json,'$.groupId')=t.id AND t.status='active'
   AND json_extract(o.result_json,'$.groupId')=t.id
   AND json_extract(o.result_json,'$.groupVersion')=t.version+1
 ) THEN RAISE(ABORT,'invalid group archive context') END;
END;
CREATE TRIGGER game_schedule_archive_context_immutable BEFORE UPDATE ON game_schedule_archive_context BEGIN
 SELECT RAISE(ABORT,'group archive context is immutable');
END;
CREATE TRIGGER game_schedule_archive_group BEFORE UPDATE OF status ON tennis_groups
WHEN OLD.status='active' AND NEW.status='archived'
BEGIN
 UPDATE game_schedule_series SET status='closed',version=version+1,updated_at=NEW.updated_at
 WHERE json_extract(template_json,'$.visibility')='group'
  AND json_extract(template_json,'$.groupId')=OLD.id;
 INSERT INTO game_schedule_operations(id,series_id,actor_id,request_id,request_hash,plan_hash,kind,expected_version,result_version,result_json,created_at)
 SELECT lower(hex(randomblob(16))),series_id,
  COALESCE((SELECT actor_id FROM notification_action_context WHERE id=1),OLD.owner_id),
  'group-archive:'||OLD.id||':'||(OLD.version+1)||':'||series_id,
  'group-archive:'||OLD.id||':'||(OLD.version+1),
  'group-archive:'||OLD.id||':'||(OLD.version+1),
  'group_archive',version-1,version,
  json_object('groupId',OLD.id,'groupVersion',OLD.version+1,'status','closed'),NEW.updated_at
 FROM game_schedule_series
 WHERE json_extract(template_json,'$.visibility')='group'
  AND json_extract(template_json,'$.groupId')=OLD.id;
 INSERT INTO game_schedule_archive_context(series_id,group_id,operation_id)
 SELECT series_id,OLD.id,id FROM game_schedule_operations
 WHERE kind='group_archive' AND json_extract(result_json,'$.groupId')=OLD.id
  AND json_extract(result_json,'$.groupVersion')=OLD.version+1;
 UPDATE games SET status='cancelled',version=version+1,updated_at=NEW.updated_at
 WHERE group_id=OLD.id AND visibility='group' AND status='scheduled' AND starts_at>NEW.updated_at
  AND series_id IN (SELECT series_id FROM game_schedule_archive_context WHERE group_id=OLD.id);
 DELETE FROM game_schedule_archive_context WHERE group_id=OLD.id;
END;


-- Transfer is synchronous inside its parent membership/delete statement. The
-- owner and every linked game move together, including cancelled/past games,
-- retaining identity/history and avoiding partial owner-deletion cascades.
CREATE TABLE game_schedule_transfer_context (
 series_id TEXT PRIMARY KEY NOT NULL REFERENCES game_schedule_series(series_id) ON DELETE CASCADE,
 group_id TEXT NOT NULL REFERENCES tennis_groups(id) ON DELETE CASCADE,
 previous_organizer_id TEXT NOT NULL REFERENCES players(id),
 organizer_id TEXT NOT NULL REFERENCES players(id),
 operation_id TEXT NOT NULL UNIQUE,
 reason TEXT NOT NULL CHECK(reason IN ('membership_loss','account_delete')),
 created_at INTEGER NOT NULL
);
CREATE TRIGGER game_schedule_transfer_context_guard BEFORE INSERT ON game_schedule_transfer_context BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM game_schedule_series s JOIN tennis_groups t ON t.id=NEW.group_id
  JOIN players p ON p.id=t.owner_id AND p.status='active'
  JOIN group_memberships gm ON gm.group_id=t.id AND gm.player_id=p.id AND gm.status='active'
  WHERE s.series_id=NEW.series_id AND s.organizer_id=NEW.previous_organizer_id
   AND NEW.organizer_id=t.owner_id AND NEW.organizer_id!=s.organizer_id
   AND json_extract(s.template_json,'$.visibility')='group'
   AND json_extract(s.template_json,'$.groupId')=t.id
 ) THEN RAISE(ABORT,'schedule transfer owner unavailable') END;
END;
CREATE TRIGGER game_schedule_transfer_context_immutable BEFORE UPDATE ON game_schedule_transfer_context BEGIN
 SELECT RAISE(ABORT,'schedule transfer context is immutable');
END;
CREATE TRIGGER game_schedule_transfer_apply AFTER INSERT ON game_schedule_transfer_context BEGIN
 UPDATE game_schedule_series SET organizer_id=NEW.organizer_id,version=version+1,updated_at=NEW.created_at WHERE series_id=NEW.series_id;
 INSERT INTO game_schedule_operations(id,series_id,actor_id,request_id,request_hash,plan_hash,kind,expected_version,result_version,result_json,created_at)
 SELECT NEW.operation_id,series_id,COALESCE((SELECT actor_id FROM notification_action_context WHERE id=1),NEW.organizer_id),
  'owner-transfer:'||NEW.operation_id,'owner-transfer:'||NEW.operation_id,'owner-transfer:'||NEW.operation_id,
  'owner_transfer',version-1,version,
  json_object('groupId',NEW.group_id,'organizerId',NEW.organizer_id,'reason',NEW.reason),NEW.created_at
 FROM game_schedule_series WHERE series_id=NEW.series_id;
 UPDATE games SET organizer_id=NEW.organizer_id,version=version+1,updated_at=NEW.created_at,
  request_id='schedule-transfer:'||NEW.series_id||':'||id
 WHERE series_id=NEW.series_id AND organizer_id=NEW.previous_organizer_id AND visibility='group' AND group_id=NEW.group_id;
 DELETE FROM game_schedule_transfer_context WHERE series_id=NEW.series_id;
END;
CREATE TRIGGER game_schedule_membership_owner_loss BEFORE UPDATE OF status,assigned_role,role ON group_memberships
WHEN NEW.status!='active' OR COALESCE(NEW.assigned_role,NEW.role) NOT IN ('organizer','coowner')
BEGIN
 INSERT INTO game_schedule_transfer_context(series_id,group_id,previous_organizer_id,organizer_id,operation_id,reason,created_at)
 SELECT s.series_id,t.id,NEW.player_id,t.owner_id,lower(hex(randomblob(16))),'membership_loss',NEW.updated_at
 FROM game_schedule_series s JOIN tennis_groups t ON t.id=NEW.group_id
 WHERE s.organizer_id=NEW.player_id AND t.owner_id!=NEW.player_id
  AND json_extract(s.template_json,'$.visibility')='group' AND json_extract(s.template_json,'$.groupId')=t.id;
END;

-- Replace only this old BEFORE DELETE trigger so ordering relative to another
-- BEFORE DELETE trigger cannot decide whether modern rows are preserved.
-- The original legacy future-game transfer is retained after modern transfer.
DROP TRIGGER transfer_group_games_before_player_delete;
CREATE TRIGGER transfer_group_games_before_player_delete BEFORE DELETE ON players
BEGIN
 INSERT INTO game_schedule_transfer_context(series_id,group_id,previous_organizer_id,organizer_id,operation_id,reason,created_at)
 SELECT s.series_id,t.id,OLD.id,t.owner_id,lower(hex(randomblob(16))),'account_delete',CAST(strftime('%s','now') AS INTEGER)*1000
 FROM game_schedule_series s JOIN tennis_groups t ON t.id=json_extract(s.template_json,'$.groupId')
 WHERE s.organizer_id=OLD.id AND t.owner_id!=OLD.id AND json_extract(s.template_json,'$.visibility')='group';
 UPDATE games SET organizer_id=(SELECT owner_id FROM tennis_groups WHERE id=games.group_id),version=version+1
 WHERE visibility='group' AND organizer_id=OLD.id AND organizer_id!=(SELECT owner_id FROM tennis_groups WHERE id=games.group_id)
  AND status='scheduled' AND starts_at>CAST(strftime('%s','now') AS INTEGER)*1000
  AND NOT EXISTS(SELECT 1 FROM game_schedule_series s WHERE s.series_id=games.series_id);
END;

-- An archived group explicitly removed during owner account deletion must not
-- leave template-only roots or invisible group occurrences behind.
CREATE TRIGGER game_schedule_group_deleted BEFORE DELETE ON tennis_groups BEGIN
 DELETE FROM games WHERE group_id=OLD.id AND visibility='group'
  AND series_id IN (SELECT series_id FROM game_schedule_series WHERE json_extract(template_json,'$.visibility')='group' AND json_extract(template_json,'$.groupId')=OLD.id);
 DELETE FROM game_schedule_series WHERE json_extract(template_json,'$.visibility')='group' AND json_extract(template_json,'$.groupId')=OLD.id;
END;


CREATE INDEX game_schedule_start_collision ON games(series_id,status,starts_at);
CREATE TRIGGER game_schedule_insert_collision_guard BEFORE INSERT ON games
WHEN NEW.status='scheduled' AND EXISTS(SELECT 1 FROM game_schedule_series WHERE series_id=NEW.series_id)
 AND EXISTS(SELECT 1 FROM games WHERE series_id=NEW.series_id AND status='scheduled' AND starts_at=NEW.starts_at)
BEGIN SELECT RAISE(ABORT,'schedule start collision'); END;
CREATE TABLE game_schedule_reschedule_targets (
 operation_id TEXT NOT NULL REFERENCES game_schedule_operations(id) ON DELETE CASCADE,
 game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 expected_version INTEGER NOT NULL,
 starts_at INTEGER NOT NULL,
 ends_at INTEGER NOT NULL CHECK(ends_at>starts_at),
 PRIMARY KEY(operation_id,game_id)
);
CREATE TRIGGER game_schedule_reschedule_target_guard BEFORE INSERT ON game_schedule_reschedule_targets BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM game_schedule_management_context c JOIN game_schedule_operations o ON o.id=c.operation_id
  JOIN game_schedule_series s ON s.series_id=o.series_id AND s.version=o.result_version
  JOIN games g ON g.id=NEW.game_id AND g.series_id=s.series_id AND g.organizer_id=s.organizer_id
  JOIN game_schedule_occurrences m ON m.game_id=g.id AND m.series_id=s.series_id
  JOIN auth_sessions a ON a.player_id=o.actor_id AND a.token_hash=c.session_hash
  JOIN players p ON p.id=o.actor_id AND p.status='active'
  JOIN players owner ON owner.id=g.organizer_id AND owner.status='active'
  WHERE c.id=1 AND c.phase='stage' AND o.id=NEW.operation_id AND g.version=NEW.expected_version
   AND ((o.kind='reschedule_single' AND g.id=json_extract(o.result_json,'$.anchorId')
      AND NEW.starts_at=json_extract(o.result_json,'$.newStart') AND NEW.ends_at=json_extract(o.result_json,'$.newEnd')
      AND NOT EXISTS(SELECT 1 FROM games duplicate WHERE duplicate.series_id=g.series_id AND duplicate.id!=g.id AND duplicate.status='scheduled' AND duplicate.starts_at=NEW.starts_at))
    OR (o.kind IN ('reschedule_weekday','reschedule_future')
      AND m.ordinal>=json_extract(o.result_json,'$.fromOrdinal')
      AND (o.kind='reschedule_future' OR m.original_weekday=json_extract(o.result_json,'$.originalWeekday'))
      AND (g.id=json_extract(o.result_json,'$.anchorId') OR g.series_exception=0 OR json_extract(o.result_json,'$.preserveExceptions')=0)
      AND EXISTS(SELECT 1 FROM json_each(o.result_json,'$.targets') target WHERE json_extract(target.value,'$.id')=g.id
        AND json_extract(target.value,'$.version')=g.version AND json_extract(target.value,'$.newStart')=NEW.starts_at AND json_extract(target.value,'$.newEnd')=NEW.ends_at)))
   AND g.status='scheduled' AND g.starts_at>o.created_at
   AND NEW.starts_at>o.created_at AND NEW.starts_at!=g.starts_at
   AND NEW.ends_at-NEW.starts_at=g.ends_at-g.starts_at
   AND a.revoked_at IS NULL AND a.expires_at>o.created_at
   AND ((g.visibility!='group' AND g.organizer_id=o.actor_id) OR (g.visibility='group' AND EXISTS(
    SELECT 1 FROM tennis_groups t JOIN group_memberships gm ON gm.group_id=t.id
    WHERE t.id=g.group_id AND t.status='active' AND gm.player_id=o.actor_id AND gm.status='active'
     AND (t.owner_id=gm.player_id OR COALESCE(gm.assigned_role,gm.role)='coowner'
      OR (g.organizer_id=gm.player_id AND COALESCE(gm.assigned_role,gm.role)='organizer')))))
 ) THEN RAISE(ABORT,'schedule reschedule target changed') END;
END;
CREATE TRIGGER game_schedule_reschedule_target_apply AFTER INSERT ON game_schedule_reschedule_targets
WHEN (SELECT kind FROM game_schedule_operations WHERE id=NEW.operation_id)='reschedule_single' BEGIN
 UPDATE games SET starts_at=NEW.starts_at,ends_at=NEW.ends_at,series_exception=1,version=version+1,
  updated_at=(SELECT created_at FROM game_schedule_operations WHERE id=NEW.operation_id)
 WHERE id=NEW.game_id;
END;
CREATE TRIGGER game_schedule_reschedule_target_immutable BEFORE UPDATE ON game_schedule_reschedule_targets BEGIN
 SELECT RAISE(ABORT,'schedule reschedule target is immutable');
END;


-- Stage every bulk target before checking final occupancy. A valid day shift
-- may move one game into another target's OLD slot; only final starts collide.
CREATE TRIGGER game_schedule_bulk_reschedule_guard BEFORE UPDATE ON game_schedule_management_context BEGIN
 SELECT CASE WHEN NEW.id!=OLD.id OR NEW.operation_id!=OLD.operation_id OR NEW.session_hash!=OLD.session_hash
  OR OLD.phase!='stage' OR NEW.phase!='apply'
  OR NOT EXISTS(SELECT 1 FROM game_schedule_operations o JOIN game_schedule_series s ON s.series_id=o.series_id AND s.version=o.result_version
    WHERE o.id=OLD.operation_id AND o.kind IN ('reschedule_weekday','reschedule_future')
     AND json_extract(o.result_json,'$.changed') BETWEEN 1 AND 512
     AND json_array_length(o.result_json,'$.targets')=json_extract(o.result_json,'$.changed')
     AND (SELECT COUNT(*) FROM game_schedule_reschedule_targets WHERE operation_id=o.id)=json_extract(o.result_json,'$.changed'))
  OR EXISTS(SELECT starts_at FROM game_schedule_reschedule_targets WHERE operation_id=OLD.operation_id GROUP BY starts_at HAVING COUNT(*)>1)
  OR EXISTS(SELECT 1 FROM game_schedule_reschedule_targets target JOIN games moved ON moved.id=target.game_id
    JOIN games occupied ON occupied.series_id=moved.series_id AND occupied.status='scheduled' AND occupied.starts_at=target.starts_at
    WHERE target.operation_id=OLD.operation_id AND NOT EXISTS(SELECT 1 FROM game_schedule_reschedule_targets other WHERE other.operation_id=OLD.operation_id AND other.game_id=occupied.id))
 THEN RAISE(ABORT,'bulk reschedule plan changed or collides') END;
END;
CREATE TRIGGER game_schedule_bulk_reschedule_apply AFTER UPDATE OF phase ON game_schedule_management_context
WHEN NEW.phase='apply' BEGIN
 UPDATE games SET starts_at=(SELECT starts_at FROM game_schedule_reschedule_targets WHERE operation_id=NEW.operation_id AND game_id=games.id),
  ends_at=(SELECT ends_at FROM game_schedule_reschedule_targets WHERE operation_id=NEW.operation_id AND game_id=games.id),
  series_exception=0,version=version+1,updated_at=(SELECT created_at FROM game_schedule_operations WHERE id=NEW.operation_id)
 WHERE id IN (SELECT game_id FROM game_schedule_reschedule_targets WHERE operation_id=NEW.operation_id);
END;
CREATE TRIGGER game_schedule_bulk_reschedule_complete BEFORE DELETE ON game_schedule_management_context
WHEN (SELECT kind FROM game_schedule_operations WHERE id=OLD.operation_id) IN ('reschedule_weekday','reschedule_future') BEGIN
 SELECT CASE WHEN OLD.phase!='apply'
  OR EXISTS(SELECT 1 FROM game_schedule_reschedule_targets target LEFT JOIN games g ON g.id=target.game_id
    WHERE target.operation_id=OLD.operation_id AND (g.id IS NULL OR g.version!=target.expected_version+1 OR g.starts_at!=target.starts_at OR g.ends_at!=target.ends_at OR g.series_exception!=0))
  OR EXISTS(SELECT 1 FROM game_schedule_reschedule_targets target JOIN games moved ON moved.id=target.game_id
    JOIN games occupied ON occupied.series_id=moved.series_id AND occupied.status='scheduled' AND occupied.starts_at=moved.starts_at AND occupied.id!=moved.id
    WHERE target.operation_id=OLD.operation_id)
 THEN RAISE(ABORT,'bulk reschedule incomplete') END;
END;
