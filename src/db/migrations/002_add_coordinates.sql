-- Add latitude and longitude columns to posts table for map functionality
ALTER TABLE posts ADD COLUMN latitude REAL;
ALTER TABLE posts ADD COLUMN longitude REAL;

-- Create index for location-based queries (future feature: posts near me)
CREATE INDEX IF NOT EXISTS idx_posts_location ON posts(latitude, longitude);
