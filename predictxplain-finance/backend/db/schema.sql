CREATE TABLE IF NOT EXISTS papers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  authors TEXT,
  year INTEGER,
  source_db TEXT,
  entry_method TEXT CHECK(entry_method IN ('imported', 'manual')) NOT NULL,
  is_duplicate BOOLEAN DEFAULT 0,
  title_abstract_status TEXT CHECK(title_abstract_status IN ('include', 'exclude', 'pending')) DEFAULT 'pending',
  fulltext_status TEXT CHECK(fulltext_status IN ('include', 'exclude', 'pending')) DEFAULT 'pending',
  exclusion_reason TEXT,
  final_decision TEXT CHECK(final_decision IN ('include', 'exclude', 'pending')) DEFAULT 'pending',
  doi_or_link TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS extraction (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paper_id INTEGER NOT NULL,
  sub_domain TEXT,
  predictive_model TEXT,
  xai_method TEXT,
  dataset TEXT,
  explanation_type TEXT CHECK(explanation_type IN ('local', 'global', 'both')),
  explanation_evaluated TEXT CHECK(explanation_evaluated IN ('fidelity_metric', 'human_study', 'none')),
  regulatory_context TEXT,
  key_findings TEXT,
  limitations TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(paper_id) REFERENCES papers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS search_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  query_text TEXT NOT NULL,
  database_used TEXT,
  date_run TEXT,
  result_count INTEGER,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Triggers to auto-update the updated_at column

CREATE TRIGGER IF NOT EXISTS papers_updated_at
AFTER UPDATE ON papers
FOR EACH ROW
BEGIN
  UPDATE papers SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS extraction_updated_at
AFTER UPDATE ON extraction
FOR EACH ROW
BEGIN
  UPDATE extraction SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS search_log_updated_at
AFTER UPDATE ON search_log
FOR EACH ROW
BEGIN
  UPDATE search_log SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;
