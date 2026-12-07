-- Keep cancelled game and attendance history, while allowing a manager to
-- remove future cancelled occurrences from every user's schedule views.
ALTER TABLE games ADD COLUMN removed_from_schedule_at INTEGER;
ALTER TABLE game_notifications ADD COLUMN expires_at INTEGER;
CREATE TABLE game_series_cancel_context (
 change_id TEXT PRIMARY KEY NOT NULL REFERENCES game_series_changes(id) ON DELETE CASCADE,
 operation TEXT NOT NULL CHECK(operation='cancel'),
 scope TEXT NOT NULL CHECK(scope IN ('single','future')),
 anchor_game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 group_id TEXT REFERENCES tennis_groups(id) ON DELETE CASCADE,
 notice_text TEXT NOT NULL CHECK(length(notice_text)<=500),
 session_hash TEXT NOT NULL
);

-- Keep the existing game-notification preference while linking a series
-- summary push to its group rather than to one cancelled occurrence.
DROP TRIGGER push_event_game_notifications;
CREATE TRIGGER push_event_game_notifications AFTER INSERT ON game_notifications
BEGIN
 INSERT OR IGNORE INTO notification_events
 SELECT lower(hex(randomblob(16))),'game_notifications',NEW.id,NEW.recipient_id,'games',NEW.kind,
  CASE WHEN NEW.expires_at IS NOT NULL THEN 'group' ELSE 'game' END,
  CASE WHEN NEW.expires_at IS NOT NULL THEN (SELECT group_id FROM games WHERE id=NEW.game_id) ELSE NEW.game_id END,
  NEW.created_at,NEW.created_at+86400000;
END;

DROP TRIGGER game_schedule_cancel_target_apply;
CREATE TRIGGER game_schedule_cancel_target_apply AFTER INSERT ON game_schedule_cancel_targets BEGIN
 UPDATE games SET status='cancelled',version=version+1,
  series_exception=CASE WHEN (SELECT kind FROM game_schedule_operations WHERE id=NEW.operation_id)='cancel_single' THEN 1 ELSE series_exception END,
  removed_from_schedule_at=CASE
   WHEN (SELECT kind FROM game_schedule_operations WHERE id=NEW.operation_id)='close'
   THEN (SELECT created_at FROM game_schedule_operations WHERE id=NEW.operation_id)
   ELSE removed_from_schedule_at END,
  updated_at=(SELECT created_at FROM game_schedule_operations WHERE id=NEW.operation_id)
 WHERE id=NEW.game_id;
END;

DROP TRIGGER series_target_apply;
CREATE TRIGGER series_target_apply AFTER INSERT ON game_series_change_targets
BEGIN
 UPDATE games SET starts_at=NEW.starts_at,ends_at=NEW.ends_at,status=NEW.status,series_exception=NEW.exception,
  removed_from_schedule_at=CASE WHEN EXISTS(SELECT 1 FROM game_series_cancel_context c WHERE c.change_id=NEW.change_id AND c.scope='future') THEN (SELECT created_at FROM game_series_changes WHERE id=NEW.change_id) ELSE removed_from_schedule_at END,
  version=version+1,updated_at=(SELECT created_at FROM game_series_changes WHERE id=NEW.change_id)
 WHERE id=NEW.game_id;
END;

CREATE TRIGGER game_schedule_removed_from_schedule_guard
BEFORE UPDATE OF removed_from_schedule_at ON games
WHEN NEW.removed_from_schedule_at IS NOT OLD.removed_from_schedule_at
BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM game_schedule_management_context c
  JOIN game_schedule_operations o ON o.id=c.operation_id
  JOIN game_schedule_series s ON s.series_id=o.series_id AND s.version=o.result_version
  JOIN game_schedule_cancel_targets target ON target.operation_id=o.id AND target.game_id=OLD.id AND target.expected_version=OLD.version
  JOIN auth_sessions session ON session.player_id=o.actor_id AND session.token_hash=c.session_hash
  JOIN players actor ON actor.id=o.actor_id AND actor.status='active'
  WHERE c.id=1 AND o.kind='close'
   AND OLD.status='scheduled' AND OLD.starts_at>o.created_at
   AND NEW.status='cancelled' AND NEW.version=OLD.version+1
   AND NEW.removed_from_schedule_at=o.created_at
   AND session.revoked_at IS NULL AND session.expires_at>o.created_at
 ) AND NOT EXISTS (
  SELECT 1 FROM game_series_cancel_context c
  JOIN game_series_change_targets target ON target.change_id=c.change_id AND target.game_id=OLD.id AND target.expected_version=OLD.version
  JOIN game_series_changes operation ON operation.id=c.change_id
  JOIN auth_sessions session ON session.player_id=operation.actor_id AND session.token_hash=c.session_hash
  JOIN players actor ON actor.id=operation.actor_id AND actor.status='active'
  WHERE c.operation='cancel' AND c.scope='future'
   AND OLD.status='scheduled' AND OLD.starts_at>operation.created_at
   AND NEW.status='cancelled' AND NEW.version=OLD.version+1 AND NEW.removed_from_schedule_at=operation.created_at
   AND session.revoked_at IS NULL AND session.expires_at>operation.created_at
 ) THEN RAISE(ABORT,'only a confirmed future series cancellation can remove games from schedules') END;
END;

CREATE INDEX games_visible_schedule ON games(removed_from_schedule_at,starts_at,id);

-- One retained notice for each active group member. Existing direct notices
-- remain for people outside the group who were involved in a specific game.
CREATE TRIGGER notify_group_series_cancel AFTER INSERT ON game_schedule_operations
WHEN NEW.kind='close' AND json_extract(NEW.result_json,'$.groupId') IS NOT NULL
BEGIN
 INSERT INTO game_notifications(id,game_id,recipient_id,actor_id,kind,reason,places_released,created_at,expires_at)
 SELECT lower(hex(randomblob(16))),json_extract(NEW.result_json,'$.anchorId'),m.player_id,NEW.actor_id,
  'game_cancelled',json_extract(NEW.result_json,'$.noticeText'),0,NEW.created_at,NEW.created_at+2592000000
 FROM group_memberships m
 WHERE m.group_id=json_extract(NEW.result_json,'$.groupId') AND m.status='active' AND m.player_id!=NEW.actor_id;
END;

CREATE TRIGGER game_series_cancel_context_guard BEFORE INSERT ON game_series_cancel_context
BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM game_series_changes c JOIN games g ON g.id=NEW.anchor_game_id
  JOIN auth_sessions session ON session.player_id=c.actor_id AND session.token_hash=NEW.session_hash
  JOIN players actor ON actor.id=c.actor_id AND actor.status='active'
  WHERE c.id=NEW.change_id AND g.id=NEW.anchor_game_id AND g.series_id IS NOT NULL
   AND g.group_id IS NEW.group_id AND session.revoked_at IS NULL AND session.expires_at>c.created_at
   AND ((g.visibility!='group' AND g.organizer_id=c.actor_id) OR (g.visibility='group' AND EXISTS(
    SELECT 1 FROM tennis_groups t JOIN group_memberships m ON m.group_id=t.id
    WHERE t.id=g.group_id AND t.status='active' AND m.player_id=c.actor_id AND m.status='active'
     AND (t.owner_id=m.player_id OR COALESCE(m.assigned_role,m.role)='coowner'
      OR (g.organizer_id=m.player_id AND COALESCE(m.assigned_role,m.role)='organizer')))))
 ) THEN RAISE(ABORT,'series cancellation authority changed') END;
END;

CREATE TRIGGER notify_group_legacy_series_cancel AFTER INSERT ON game_series_cancel_context
WHEN NEW.scope='future' AND NEW.group_id IS NOT NULL
BEGIN
 INSERT INTO game_notifications(id,game_id,recipient_id,actor_id,kind,reason,places_released,created_at,expires_at)
 SELECT lower(hex(randomblob(16))),NEW.anchor_game_id,m.player_id,c.actor_id,'game_cancelled',NEW.notice_text,0,c.created_at,c.created_at+2592000000
 FROM group_memberships m JOIN game_series_changes c ON c.id=NEW.change_id
 WHERE m.group_id=NEW.group_id AND m.status='active' AND m.player_id!=c.actor_id;
END;

-- The series notice covers group members, so avoid one game notice per
-- occurrence for those same people. Keep direct notices for outsiders.
DROP TRIGGER notify_players_on_game_cancellation;
CREATE TRIGGER notify_players_on_game_cancellation AFTER UPDATE OF status ON games
WHEN OLD.status='scheduled' AND NEW.status='cancelled' AND NEW.visibility IN ('public','group','unlisted')
BEGIN
 INSERT INTO game_notifications(id,game_id,recipient_id,actor_id,kind,reason,places_released,created_at)
 SELECT lower(hex(randomblob(16))),NEW.id,p.id,COALESCE((SELECT actor_id FROM notification_action_context WHERE id=1),NEW.organizer_id),'game_cancelled','',0,NEW.updated_at FROM players p
 WHERE p.status='active' AND
 (p.id=NEW.organizer_id OR EXISTS(SELECT 1 FROM game_participants gp WHERE gp.game_id=NEW.id AND gp.player_id=p.id) OR EXISTS(SELECT 1 FROM game_join_requests r WHERE r.game_id=NEW.id AND r.player_id=p.id AND r.status='pending'))
 AND NOT EXISTS(SELECT 1 FROM game_schedule_cancel_targets ct JOIN game_schedule_operations op ON op.id=ct.operation_id
  JOIN group_memberships gm ON gm.group_id=NEW.group_id AND gm.player_id=p.id AND gm.status='active'
  WHERE ct.game_id=NEW.id AND op.kind='close' AND json_extract(op.result_json,'$.groupId')=NEW.group_id)
 AND NOT EXISTS(SELECT 1 FROM game_series_change_targets ct JOIN game_series_cancel_context c ON c.change_id=ct.change_id
  JOIN group_memberships gm ON gm.group_id=NEW.group_id AND gm.player_id=p.id AND gm.status='active'
  WHERE ct.game_id=NEW.id AND c.scope='future' AND c.group_id=NEW.group_id);
END;

DROP TRIGGER notify_invited_waiting_on_cancellation;
CREATE TRIGGER notify_invited_waiting_on_cancellation AFTER UPDATE OF status ON games
WHEN OLD.status='scheduled' AND NEW.status='cancelled'
BEGIN
 INSERT INTO game_notifications(id,game_id,recipient_id,actor_id,kind,reason,places_released,created_at)
 SELECT lower(hex(randomblob(16))),NEW.id,p.id,COALESCE((SELECT actor_id FROM notification_action_context WHERE id=1),NEW.organizer_id),'game_cancelled','',0,NEW.updated_at FROM players p
 WHERE p.status='active' AND p.id!=NEW.organizer_id AND
 (EXISTS(SELECT 1 FROM player_game_invitations i WHERE i.game_id=NEW.id AND i.recipient_id=p.id) OR EXISTS(SELECT 1 FROM game_waitlist w WHERE w.game_id=NEW.id AND w.player_id=p.id AND w.status IN ('waiting','offered')))
 AND NOT EXISTS(SELECT 1 FROM game_participants gp WHERE gp.game_id=NEW.id AND gp.player_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM game_join_requests r WHERE r.game_id=NEW.id AND r.player_id=p.id)
 AND NOT EXISTS(SELECT 1 FROM game_schedule_cancel_targets ct JOIN game_schedule_operations op ON op.id=ct.operation_id
  JOIN group_memberships gm ON gm.group_id=NEW.group_id AND gm.player_id=p.id AND gm.status='active'
  WHERE ct.game_id=NEW.id AND op.kind='close' AND json_extract(op.result_json,'$.groupId')=NEW.group_id)
 AND NOT EXISTS(SELECT 1 FROM game_series_change_targets ct JOIN game_series_cancel_context c ON c.change_id=ct.change_id
  JOIN group_memberships gm ON gm.group_id=NEW.group_id AND gm.player_id=p.id AND gm.status='active'
  WHERE ct.game_id=NEW.id AND c.scope='future' AND c.group_id=NEW.group_id);
END;
