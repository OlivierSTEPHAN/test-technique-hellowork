-- Up Migration
CREATE TABLE offers (
    source text NOT NULL CHECK (source IN ('demo', 'france-travail')),
    id text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    url text,
    created_at timestamptz NOT NULL,
    location text NOT NULL,
    company text,
    contract text,
    salary text,
    active boolean NOT NULL DEFAULT true,
    PRIMARY KEY (source, id)
);

CREATE INDEX offers_active_created_at_idx
    ON offers (source, created_at DESC, id DESC)
    WHERE active;

CREATE TABLE favorites (
    source text NOT NULL,
    offer_id text NOT NULL,
    PRIMARY KEY (source, offer_id),
    FOREIGN KEY (source, offer_id) REFERENCES offers (source, id)
);

-- Down Migration
DROP TABLE favorites;
DROP TABLE offers;
