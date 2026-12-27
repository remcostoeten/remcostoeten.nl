CREATE TABLE IF NOT EXISTS v2026_component_favorite_votes (
    scope text NOT NULL,
    entry_id text NOT NULL,
    visitor text NOT NULL,
    created_at timestamp NOT NULL DEFAULT now(),
    PRIMARY KEY (scope, entry_id, visitor)
);
