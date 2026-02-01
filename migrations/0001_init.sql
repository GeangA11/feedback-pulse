DROP TABLE IF EXISTS feedback;

CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL,
  title TEXT,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  ai_summary TEXT,
  ai_theme TEXT,
  ai_sentiment TEXT,
  ai_urgency INTEGER
);