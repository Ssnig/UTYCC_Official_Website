-- UTYCC Official Website — PostgreSQL schema
-- Ported from MySQL `registration_db` (see legacy Rform/db.txt)

CREATE TABLE IF NOT EXISTS students (
    student_id            SERIAL PRIMARY KEY,
    year                  VARCHAR(20),
    academic_year         VARCHAR(20),
    seat_no               VARCHAR(50) UNIQUE NOT NULL,
    entry_year            VARCHAR(10),
    student_email         VARCHAR(100),
    dormitory_preference  SMALLINT DEFAULT 0,
    preferences           JSONB,
    selected_major        VARCHAR(10),
    student_name_mm       VARCHAR(255),
    student_name_en       VARCHAR(255),
    student_race          VARCHAR(50),
    student_religion      VARCHAR(50),
    student_nrc           VARCHAR(100) UNIQUE,
    student_dob           DATE,
    student_birthplace    VARCHAR(255),
    state_region          VARCHAR(100),
    township              VARCHAR(100),
    student_phone         VARCHAR(20),
    student_address       TEXT,
    "date"                TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    photo_url             TEXT,
    hostel_photo_url      TEXT,
    status                VARCHAR(20) DEFAULT 'pending',
    payment_status        VARCHAR(20) DEFAULT 'pending',
    payment_receipt_path  TEXT,
    -- uploaded documents
    doc_recommendation    TEXT,
    doc_medical           TEXT,
    doc_certificate       TEXT,
    doc_grades            TEXT,
    doc_household         TEXT,
    doc_student_nrc_front TEXT,
    doc_student_nrc_back  TEXT,
    doc_father_nrc_front  TEXT,
    doc_father_nrc_back   TEXT,
    doc_mother_nrc_front  TEXT,
    doc_mother_nrc_back   TEXT,
    updated_at            TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS fathers (
    father_id            SERIAL PRIMARY KEY,
    student_id           INTEGER NOT NULL UNIQUE REFERENCES students(student_id) ON DELETE CASCADE,
    father_name_mm       VARCHAR(255),
    father_name_en       VARCHAR(255),
    father_race          VARCHAR(50),
    father_religion      VARCHAR(50),
    father_nrc           VARCHAR(100),
    father_phone         VARCHAR(20),
    father_info          TEXT,
    father_deceased_year INTEGER,
    father_address       TEXT
);

CREATE TABLE IF NOT EXISTS mothers (
    mother_id            SERIAL PRIMARY KEY,
    student_id           INTEGER NOT NULL UNIQUE REFERENCES students(student_id) ON DELETE CASCADE,
    mother_name_mm       VARCHAR(255),
    mother_name_en       VARCHAR(255),
    mother_race          VARCHAR(50),
    mother_religion      VARCHAR(50),
    mother_nrc           VARCHAR(100),
    mother_phone         VARCHAR(20),
    mother_info          TEXT,
    mother_deceased_year INTEGER,
    mother_address       TEXT
);

CREATE TABLE IF NOT EXISTS preferences (
    preference_id   SERIAL PRIMARY KEY,
    student_id      INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    preference_order SMALLINT NOT NULL CHECK (preference_order BETWEEN 1 AND 5),
    major_code      VARCHAR(10) NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pre_approved_students (
    id           SERIAL PRIMARY KEY,
    sequence_no  VARCHAR(255) UNIQUE NOT NULL,
    seat_no      VARCHAR(255) UNIQUE NOT NULL,
    student_name_mm VARCHAR(255) NOT NULL,
    nrc          VARCHAR(255) UNIQUE NOT NULL,
    dob          DATE NOT NULL,
    is_applying  BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS feedback (
    feedback_id    SERIAL PRIMARY KEY,
    student_name   VARCHAR(255),
    student_email  VARCHAR(255),
    message        TEXT NOT NULL,
    reply_message  TEXT,
    replied_at     TIMESTAMP,
    submitted_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS exam_results (
    id          SERIAL PRIMARY KEY,
    year        VARCHAR(10) NOT NULL,
    semester    VARCHAR(10) NOT NULL,
    major       VARCHAR(50) NOT NULL,
    image_path  TEXT NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activities (
    id             SERIAL PRIMARY KEY,
    image_url      TEXT NOT NULL,
    title_en       VARCHAR(255) NOT NULL,
    title_my       VARCHAR(255) NOT NULL,
    description_en TEXT NOT NULL DEFAULT '',
    description_my TEXT NOT NULL DEFAULT '',
    tag            VARCHAR(50) DEFAULT 'campus',
    activity_date  DATE,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_settings (
    setting_key   VARCHAR(255) PRIMARY KEY,
    setting_value TEXT
);

CREATE TABLE IF NOT EXISTS stats_settings (
    setting_key   VARCHAR(255) PRIMARY KEY,
    setting_value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
    id            SERIAL PRIMARY KEY,
    admin_user    VARCHAR(50) UNIQUE NOT NULL,
    password      VARCHAR(255) NOT NULL,          -- bcrypt hash
    token_version INTEGER NOT NULL DEFAULT 1,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE admins ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS super_admins (
    super_admin_id INTEGER PRIMARY KEY REFERENCES admins(id) ON DELETE CASCADE
);

-- Server-side multi-step registration drafts (replaces PHP session state)
CREATE TABLE IF NOT EXISTS registration_drafts (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kind         VARCHAR(10) NOT NULL CHECK (kind IN ('new','returning')),
    data         JSONB NOT NULL DEFAULT '{}'::jsonb,
    files        JSONB NOT NULL DEFAULT '{}'::jsonb,   -- field -> stored path
    status       VARCHAR(20) NOT NULL DEFAULT 'in_progress'
                 CHECK (status IN ('in_progress','submitted','expired')),
    student_id   INTEGER REFERENCES students(student_id) ON DELETE SET NULL,
    expires_at   TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '24 hours'),
    created_at   TIMESTAMPTZ DEFAULT now(),
    updated_at   TIMESTAMPTZ DEFAULT now()
);

-- Idempotent upgrades for existing databases
ALTER TABLE students ADD COLUMN IF NOT EXISTS hostel_photo_url TEXT;
ALTER TABLE students ALTER COLUMN updated_at TYPE TIMESTAMPTZ USING updated_at AT TIME ZONE 'UTC';
ALTER TABLE students ALTER COLUMN updated_at SET DEFAULT now();
ALTER TABLE registration_drafts ALTER COLUMN expires_at TYPE TIMESTAMPTZ USING expires_at AT TIME ZONE 'UTC';
ALTER TABLE registration_drafts ALTER COLUMN expires_at SET DEFAULT (now() + INTERVAL '24 hours');
ALTER TABLE registration_drafts ALTER COLUMN created_at TYPE TIMESTAMPTZ USING created_at AT TIME ZONE 'UTC';
ALTER TABLE registration_drafts ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE registration_drafts ALTER COLUMN updated_at TYPE TIMESTAMPTZ USING updated_at AT TIME ZONE 'UTC';
ALTER TABLE registration_drafts ALTER COLUMN updated_at SET DEFAULT now();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_students_payment_status'
  ) THEN
    ALTER TABLE students ADD CONSTRAINT chk_students_payment_status
      CHECK (payment_status IN ('pending','submitted','paid','rejected'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);
CREATE INDEX IF NOT EXISTS idx_students_nrc ON students(student_nrc);
CREATE INDEX IF NOT EXISTS idx_preferences_student ON preferences(student_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_filters ON exam_results(year, semester, major);
CREATE INDEX IF NOT EXISTS idx_drafts_status ON registration_drafts(status);

-- Returning-student email OTP challenges (2FA for returning verification)
CREATE TABLE IF NOT EXISTS returning_verification_otps (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id  INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    code_hash   VARCHAR(255) NOT NULL,
    payload     JSONB NOT NULL DEFAULT '{}'::jsonb,
    attempts    SMALLINT NOT NULL DEFAULT 0,
    expires_at  TIMESTAMPTZ NOT NULL,
    consumed_at TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_returning_otps_student ON returning_verification_otps(student_id);

-- Change log for admin dashboard live-update polling (replaces Admin/check_update.php)
CREATE TABLE IF NOT EXISTS change_log (
    id         BIGSERIAL PRIMARY KEY,
    entity     VARCHAR(50) NOT NULL,
    entity_id  INTEGER NOT NULL,
    action     VARCHAR(10) NOT NULL CHECK (action IN ('insert','update','delete')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_change_log_created ON change_log(created_at);

CREATE OR REPLACE FUNCTION log_student_change() RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE') THEN
        INSERT INTO change_log(entity, entity_id, action) VALUES ('students', OLD.student_id, 'delete');
        RETURN OLD;
    ELSIF (TG_OP = 'UPDATE') THEN
        INSERT INTO change_log(entity, entity_id, action) VALUES ('students', NEW.student_id, 'update');
        RETURN NEW;
    ELSE
        INSERT INTO change_log(entity, entity_id, action) VALUES ('students', NEW.student_id, 'insert');
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_students_change_log ON students;
CREATE TRIGGER trg_students_change_log
    AFTER INSERT OR UPDATE OR DELETE ON students
    FOR EACH ROW EXECUTE FUNCTION log_student_change();

-- Keep students.updated_at fresh
CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_students_updated_at ON students;
CREATE TRIGGER trg_students_updated_at
    BEFORE UPDATE ON students
    FOR EACH ROW
    WHEN (OLD.* IS DISTINCT FROM NEW.*)
    EXECUTE FUNCTION touch_updated_at();
