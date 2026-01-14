Schema Migration Guidelines

Overview

This document outlines best practices for managing and evolving the database schema for the Family Locator backend. It is intended for developers, DBAs, and contributors who interact with the PostgreSQL schema.

Table of Contents

Create Tables Safely

Rebuilding the Database

Writing Migrations

Altering Existing Tables

Keeping the Schema Modular

Foreign Key Verification

Testing Inserts

1. Create Tables Safely

Use CREATE TABLE IF NOT EXISTS to prevent errors when re-running schema files:

CREATE TABLE IF NOT EXISTS users (...);

This avoids issues like:

ERROR: relation "users" already exists

2. Rebuilding the Database

To reset the database cleanly, use:

DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS groups CASCADE;
-- repeat for all tables

Then re-run the unified schema file.

3. Writing Migrations

Use incremental migration files instead of editing the master schema directly:

/database/migrations/
    001_add_message_reactions.sql
    002_add_indexes.sql
    003_add_notifications.sql

This keeps schema history clean and version-controlled.

4. Altering Existing Tables

Never modify existing tables directly in production. Instead, use migration files:

ALTER TABLE messages ADD COLUMN edited_at TIMESTAMPTZ;

5. Keeping the Schema Modular

Organize tables by domain:

Core: users, messages, groups

Auth: sessions, devices

System: audit_logs, reports

Advertiser: ad_campaigns, ad_clicks

Future modules (billing, analytics, etc.) should follow the same pattern.

6. Foreign Key Verification

Use pgAdmin to visually inspect foreign key relationships. This helps catch:

missing cascades

incorrect references

orphaned rows

7. Testing Inserts

After adding new tables, always test with sample inserts:

INSERT INTO ad_campaigns (...) VALUES (...);
INSERT INTO message_reactions (...) VALUES (...);

This confirms:

foreign keys work

defaults are applied

constraints behave correctly

Final Notes

This document should be updated as the schema evolves. Keep it versioned in Git and visible to all contributors.

Recommended location: /database/schema-migration-guidelines.md