-- Allow only guarded, optimistic-concurrency occurrence settings edits.
-- Templates, dates, sport, ownership and original occurrence identity remain immutable.
-- Existing edit jobs are transient; nullable column preserves older code compatibility.
ALTER TABLE game_edit_jobs ADD COLUMN expected_version INTEGER;
DROP TRIGGER game_schedule_adopted_legacy_write_guard;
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

 AND NOT EXISTS (
  SELECT 1 FROM game_edit_jobs j
  WHERE j.game_id=OLD.id AND j.expected_version=OLD.version
   AND j.old_capacity=COALESCE(OLD.event_capacity,OLD.capacity)
   AND j.new_capacity=NEW.event_capacity AND j.created_at=NEW.updated_at
   AND OLD.status='scheduled' AND OLD.starts_at>j.created_at
   AND NEW.status=OLD.status AND NEW.starts_at=OLD.starts_at AND NEW.ends_at=OLD.ends_at
   AND NEW.organizer_id=OLD.organizer_id AND NEW.version=OLD.version+1
   AND NEW.series_id IS OLD.series_id AND NEW.series_week IS OLD.series_week
   AND NEW.series_weeks IS OLD.series_weeks AND NEW.series_exception IS OLD.series_exception
   AND NEW.sport=OLD.sport AND NEW.visibility=OLD.visibility AND NEW.group_id IS OLD.group_id
   AND NEW.court_id=OLD.court_id AND NEW.court_name=OLD.court_name
   AND NEW.court_lat=OLD.court_lat AND NEW.court_lon=OLD.court_lon AND NEW.court_access=OLD.court_access
 )
BEGIN SELECT RAISE(ABORT,'adopted schedule requires revision-aware management'); END;
