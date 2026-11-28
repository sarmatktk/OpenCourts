ALTER TABLE players ADD COLUMN general_location_lat REAL;
ALTER TABLE players ADD COLUMN general_location_lon REAL;

CREATE INDEX players_discovery_coordinates_idx
  ON players(general_location_lat, general_location_lon, id)
  WHERE status = 'active'
    AND discoverable = 1
    AND general_location_lat IS NOT NULL
    AND general_location_lon IS NOT NULL;
