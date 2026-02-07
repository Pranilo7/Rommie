-- Add phone number field to users table
ALTER TABLE users ADD COLUMN phone VARCHAR(20) DEFAULT NULL AFTER email;

