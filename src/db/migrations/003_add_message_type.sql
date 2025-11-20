-- Add message_type column to messages table
ALTER TABLE messages ADD COLUMN message_type TEXT DEFAULT 'user' CHECK(message_type IN ('user', 'system'));

-- Update existing messages to be 'user' type
UPDATE messages SET message_type = 'user' WHERE message_type IS NULL;
