-- Create messages table for post-specific message threads
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  join_request_id INTEGER NOT NULL,
  sender_id TEXT NOT NULL,
  message_text TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (join_request_id) REFERENCES join_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_messages_join_request_id ON messages(join_request_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
