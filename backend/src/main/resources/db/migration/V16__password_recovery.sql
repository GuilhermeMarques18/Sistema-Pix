ALTER TABLE usuario
    ADD COLUMN credentials_version INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN password_reset_digest VARCHAR(64),
    ADD COLUMN password_reset_expires_at TIMESTAMP WITH TIME ZONE;
