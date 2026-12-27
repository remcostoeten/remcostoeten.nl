CREATE TABLE IF NOT EXISTS v2026_component_favorites (
    scope text NOT NULL,
    entry_id text NOT NULL,
    total integer NOT NULL DEFAULT 0,
    updated_at timestamp NOT NULL DEFAULT now(),
    PRIMARY KEY (scope, entry_id)
);
