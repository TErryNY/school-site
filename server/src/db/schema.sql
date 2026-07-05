-- ==========================================================================
-- Totally Kids Preparatory School - Relational schema (PostgreSQL)
-- ==========================================================================
-- This file is idempotent: it can be run repeatedly without error.
-- The migrate script optionally drops the tables first when passed --reset.
-- ==========================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- --------------------------------------------------------------------------
-- Users (admin / staff authentication)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'admin'
                  CHECK (role IN ('admin', 'staff')),
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- --------------------------------------------------------------------------
-- Parents / Guardians
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS parents (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name  TEXT NOT NULL,
    email      TEXT,
    phone      TEXT,
    address    TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS parents_email_unique
    ON parents (lower(email)) WHERE email IS NOT NULL;

-- --------------------------------------------------------------------------
-- Children (belong to a parent)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS children (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id     UUID REFERENCES parents (id) ON DELETE CASCADE,
    full_name     TEXT NOT NULL,
    date_of_birth DATE,
    gender        TEXT CHECK (gender IN ('male', 'female', 'other')),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS children_parent_idx ON children (parent_id);

-- --------------------------------------------------------------------------
-- Admission Applications
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS applications (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_number TEXT NOT NULL UNIQUE,
    parent_id          UUID REFERENCES parents (id) ON DELETE SET NULL,
    child_id           UUID REFERENCES children (id) ON DELETE SET NULL,
    parent_name        TEXT NOT NULL,
    parent_phone       TEXT NOT NULL,
    parent_email       TEXT NOT NULL,
    child_name         TEXT NOT NULL,
    date_of_birth      DATE,
    age                INTEGER,
    preferred_grade    TEXT,
    preferred_term     TEXT,
    previous_school    TEXT,
    medical_notes      TEXT,
    emergency_contact  TEXT,
    status             TEXT NOT NULL DEFAULT 'pending'
                       CHECK (status IN ('pending', 'reviewing', 'approved', 'rejected', 'waitlisted')),
    admin_notes        TEXT,
    submitted_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    reviewed_at        TIMESTAMPTZ,
    reviewed_by        UUID REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS applications_status_idx ON applications (status);
CREATE INDEX IF NOT EXISTS applications_submitted_idx ON applications (submitted_at DESC);

-- --------------------------------------------------------------------------
-- Announcements / Parent Notice Board
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS announcements (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title       TEXT NOT NULL,
    description TEXT NOT NULL,
    category    TEXT NOT NULL DEFAULT 'general'
                CHECK (category IN ('event', 'academic', 'general', 'urgent')),
    priority    TEXT NOT NULL DEFAULT 'normal'
                CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    status      TEXT NOT NULL DEFAULT 'published'
                CHECK (status IN ('draft', 'published', 'archived')),
    posted_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    publish_at  TIMESTAMPTZ,
    expiry_date TIMESTAMPTZ,
    created_by  UUID REFERENCES users (id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS announcements_status_idx ON announcements (status);
CREATE INDEX IF NOT EXISTS announcements_category_idx ON announcements (category);
CREATE INDEX IF NOT EXISTS announcements_posted_idx ON announcements (posted_at DESC);

-- --------------------------------------------------------------------------
-- Events (calendar)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title       TEXT NOT NULL,
    description TEXT,
    category    TEXT NOT NULL DEFAULT 'general'
                CHECK (category IN ('sports', 'open-day', 'meeting', 'graduation', 'holiday', 'tour', 'general')),
    start_date  TIMESTAMPTZ NOT NULL,
    end_date    TIMESTAMPTZ,
    location    TEXT,
    all_day     BOOLEAN NOT NULL DEFAULT FALSE,
    created_by  UUID REFERENCES users (id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS events_start_idx ON events (start_date);

-- --------------------------------------------------------------------------
-- Bookings (school visits: admissions / tour / meeting)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_name TEXT NOT NULL,
    email       TEXT NOT NULL,
    phone       TEXT NOT NULL,
    reason      TEXT NOT NULL DEFAULT 'tour'
                CHECK (reason IN ('admissions', 'tour', 'meeting')),
    visit_date  DATE NOT NULL,
    visit_time  TIME NOT NULL,
    status      TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
    notes       TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Prevent double bookings for the same slot (cancelled slots are freed).
CREATE UNIQUE INDEX IF NOT EXISTS bookings_slot_unique
    ON bookings (visit_date, visit_time)
    WHERE status <> 'cancelled';

-- --------------------------------------------------------------------------
-- Parent Reviews
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT NOT NULL,
    child_grade TEXT,
    rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT NOT NULL,
    photo_url   TEXT,
    status      TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'approved', 'rejected')),
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    approved_at TIMESTAMPTZ,
    approved_by UUID REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS reviews_status_idx ON reviews (status);

-- --------------------------------------------------------------------------
-- Gallery
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS gallery (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title       TEXT,
    caption     TEXT,
    category    TEXT NOT NULL DEFAULT 'events'
                CHECK (category IN ('classrooms', 'outdoor-play', 'graduation', 'learning-activities', 'sports', 'events')),
    image_url   TEXT NOT NULL,
    sort_order  INTEGER NOT NULL DEFAULT 0,
    uploaded_by UUID REFERENCES users (id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS gallery_category_idx ON gallery (category);

-- --------------------------------------------------------------------------
-- Enquiries (contact form messages)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enquiries (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    phone      TEXT,
    subject    TEXT,
    message    TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'new'
               CHECK (status IN ('new', 'read', 'replied', 'closed')),
    reply      TEXT,
    replied_at TIMESTAMPTZ,
    replied_by UUID REFERENCES users (id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS enquiries_status_idx ON enquiries (status);

-- --------------------------------------------------------------------------
-- Settings (key / value store for site configuration)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
    key        TEXT PRIMARY KEY,
    value      JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
