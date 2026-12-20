CREATE TABLE IF NOT EXISTS daily (
  day TEXT NOT NULL,
  resource TEXT NOT NULL,
  agent TEXT NOT NULL,
  confidence TEXT NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY(day, resource, agent, confidence)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS cache (
  name TEXT PRIMARY KEY,
  fetched INTEGER NOT NULL,
  body TEXT NOT NULL
);

-- No per-visit rows, identifiers, provider names or timestamps.
CREATE TABLE IF NOT EXISTS traffic (
  day TEXT NOT NULL,
  resource TEXT NOT NULL,
  network TEXT NOT NULL,
  signal TEXT NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY(day, resource, network, signal)
) WITHOUT ROWID;
