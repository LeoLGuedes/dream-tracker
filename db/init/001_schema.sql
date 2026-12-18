CREATE TABLE mentors (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE students (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    mentor_id   BIGINT NOT NULL REFERENCES mentors (id) ON DELETE RESTRICT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    grad_year   SMALLINT NOT NULL CHECK (grad_year >= 2020),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_students_mentor_id ON students (mentor_id);


CREATE TABLE universities (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        TEXT NOT NULL,
    country     TEXT NOT NULL CHECK (country ~ '^[A-Z]{2}$'),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (name, country)
);


CREATE TABLE applications (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id      BIGINT NOT NULL REFERENCES students (id) ON DELETE CASCADE,
    university_id   BIGINT NOT NULL REFERENCES universities (id) ON DELETE RESTRICT,
    round           TEXT NOT NULL CHECK (round IN ('ED', 'EA', 'RD')),
    deadline        DATE NOT NULL,
    status          TEXT NOT NULL DEFAULT 'planning'
                    CHECK (status IN ('planning', 'submitted', 'accepted', 'rejected', 'waitlisted')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, university_id, round)
);

CREATE INDEX idx_applications_deadline ON applications (deadline);

CREATE UNIQUE INDEX uq_applications_one_ed_per_student
    ON applications (student_id)
    WHERE round = 'ED';


CREATE TABLE requirements (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    application_id  BIGINT NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
    type            TEXT NOT NULL
                    CHECK (type IN ('essay', 'recommendation', 'test_score', 'transcript', 'financial_docs')),
    description     TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'in_progress', 'done')),
    due_date        DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_requirements_application_id ON requirements (application_id);










