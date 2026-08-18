const express = require('express');
const router = express.Router();
const multer = require('multer');
const { parse } = require('csv-parse/sync');
const { checkDuplicate } = require('../utils/dedupe');

const upload = multer({ storage: multer.memoryStorage() });

// Common variations of column headers
const COLUMN_ALIASES = {
  title: ['title', 'document title', 'article title'],
  authors: ['authors', 'author', 'author names'],
  year: ['year', 'publication year', 'pub year'],
  source_db: ['source', 'database', 'source title', 'publisher'],
  doi_or_link: ['doi', 'link', 'url', 'document object identifier']
};

function autoMapColumns(headers) {
  const mapping = {};
  headers.forEach(header => {
    const lowerHeader = header.toLowerCase().trim();
    for (const [key, aliases] of Object.entries(COLUMN_ALIASES)) {
      if (aliases.includes(lowerHeader)) {
        mapping[key] = header; // mapping standard key to actual CSV header
        break;
      }
    }
  });
  return mapping;
}

// POST /preview - Uploads CSV, parses, returns preview and mapping
router.post('/preview', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  try {
    const csvData = req.file.buffer.toString('utf8');
    const records = parse(csvData, { columns: true, skip_empty_lines: true });
    
    if (records.length === 0) return res.status(400).json({ error: 'CSV is empty' });

    const headers = Object.keys(records[0]);
    const autoMapping = autoMapColumns(headers);

    req.db.all('SELECT id, title FROM papers', [], (err, existingPapers) => {
      if (err) return res.status(500).json({ error: err.message });

      // Apply mapping and check duplicates
      const previewData = records.map(record => {
        const mappedRecord = {
          title: record[autoMapping.title] || '',
          authors: record[autoMapping.authors] || '',
          year: parseInt(record[autoMapping.year]) || null,
          source_db: record[autoMapping.source_db] || '',
          doi_or_link: record[autoMapping.doi_or_link] || '',
          _original: record // keep original for manual mapping changes
        };

        const dupCheck = checkDuplicate({ title: mappedRecord.title }, existingPapers);
        mappedRecord.is_duplicate = dupCheck.isDuplicate;
        mappedRecord.duplicate_score = dupCheck.similarityScore;
        mappedRecord.matched_paper = dupCheck.matchedPaper;

        return mappedRecord;
      });

      res.json({
        headers,
        autoMapping,
        previewData
      });
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to parse CSV: ' + err.message });
  }
});

// POST /confirm - Accepts confirmed data and inserts
router.post('/confirm', (req, res) => {
  const { papers, source_db } = req.body; // papers is an array of mapped objects

  if (!Array.isArray(papers) || papers.length === 0) {
    return res.status(400).json({ error: 'No papers to insert' });
  }

  req.db.serialize(() => {
    req.db.run('BEGIN TRANSACTION');
    
    const stmt = req.db.prepare(`
      INSERT INTO papers 
      (title, authors, year, source_db, entry_method, is_duplicate)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    let errorOccurred = false;

    papers.forEach(p => {
      stmt.run([
        p.title, p.authors, p.year, source_db || p.source_db || 'Imported CSV', 
        'imported', p.is_duplicate ? 1 : 0
      ], function(err) {
        if (err) errorOccurred = true;
      });
    });

    stmt.finalize();

    if (errorOccurred) {
      req.db.run('ROLLBACK');
      res.status(500).json({ error: 'Error inserting some papers. Transaction rolled back.' });
    } else {
      req.db.run('COMMIT');
      res.json({ message: `Successfully imported ${papers.length} papers.` });
    }
  });
});

module.exports = router;
