-- An app account needs a phone number; an email address is optional.
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
