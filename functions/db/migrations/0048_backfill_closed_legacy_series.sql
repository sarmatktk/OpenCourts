-- Older series closures predate the modern cancellation operation log. Allow a
-- marker only when the stored series is closed and has no remaining scheduled
-- future occurrences. Individual and weekday cancellations in active series
-- keep their schedule visibility.
DROP TRIGGER game_schedule_removed_from_schedule_guard;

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
 ) AND NOT EXISTS (
  SELECT 1 FROM game_schedule_cancel_targets target
  JOIN game_schedule_operations operation ON operation.id=target.operation_id
  WHERE target.game_id=OLD.id AND operation.series_id=OLD.series_id
   AND operation.kind='close' AND OLD.status='cancelled'
   AND NEW.status='cancelled' AND NEW.version=OLD.version
   AND NEW.removed_from_schedule_at=operation.created_at
 ) AND NOT EXISTS (
  SELECT 1 FROM game_schedule_series series
  WHERE series.series_id=OLD.series_id AND series.status='closed'
   AND OLD.status='cancelled' AND OLD.starts_at>CAST(strftime('%s','now') AS INTEGER)*1000
   AND NEW.status='cancelled' AND NEW.version=OLD.version
   AND NEW.removed_from_schedule_at>0
   AND NOT EXISTS (
    SELECT 1 FROM games remaining
    WHERE remaining.series_id=OLD.series_id AND remaining.status='scheduled'
     AND remaining.starts_at>CAST(strftime('%s','now') AS INTEGER)*1000
   )
 ) THEN RAISE(ABORT,'only a confirmed future series cancellation can remove games from schedules') END;
END;

UPDATE games
SET removed_from_schedule_at=CAST(strftime('%s','now') AS INTEGER)*1000
WHERE status='cancelled'
 AND starts_at>CAST(strftime('%s','now') AS INTEGER)*1000
 AND removed_from_schedule_at IS NULL
 AND EXISTS (
  SELECT 1 FROM game_schedule_series series
  WHERE series.series_id=games.series_id AND series.status='closed'
 )
 AND NOT EXISTS (
  SELECT 1 FROM games remaining
  WHERE remaining.series_id=games.series_id AND remaining.status='scheduled'
   AND remaining.starts_at>CAST(strftime('%s','now') AS INTEGER)*1000
 );
