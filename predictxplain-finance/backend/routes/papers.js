const express = require('express');
const router = express.Router();
const { checkDuplicate } = require('../utils/dedupe');

// GET all papers
router.get('/', (req, res) => {
  const query = 'SELECT * FROM papers ORDER BY created_at DESC';
  req.db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST to check for duplicate before manual entry
router.post('/check-duplicate', (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  req.db.all('SELECT id, title FROM papers', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const duplicateResult = checkDuplicate({ title }, rows);
    res.json(duplicateResult);
  });
});

// POST a new paper (manual entry)
router.post('/', (req, res) => {
  const { 
    title, authors, year, source_db, doi_or_link, notes, 
    title_abstract_status, fulltext_status, force 
  } = req.body;

  if (!title) return res.status(400).json({ error: 'Title is required' });

  const insertPaper = (isDup) => {
    // compute final_decision
    let final_decision = 'pending';
    let t_status = title_abstract_status || 'pending';
    let f_status = fulltext_status || 'pending';
    
    if (t_status === 'include' && f_status === 'include') final_decision = 'include';
    else if (t_status === 'exclude' || f_status === 'exclude') final_decision = 'exclude';

    const stmt = req.db.prepare(`
      INSERT INTO papers 
      (title, authors, year, source_db, entry_method, is_duplicate, title_abstract_status, fulltext_status, final_decision, doi_or_link, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run([
      title, authors, year, source_db, 'manual', isDup ? 1 : 0, 
      t_status, f_status, final_decision, doi_or_link, notes
    ], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, message: 'Paper added successfully' });
    });
    stmt.finalize();
  };

  if (!force) {
    req.db.all('SELECT id, title FROM papers', [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      const dup = checkDuplicate({ title }, rows);
      if (dup.isDuplicate) {
        return res.status(409).json({ duplicate: true, match: dup.matchedPaper, score: dup.similarityScore });
      }
      insertPaper(false);
    });
  } else {
    // If forced, it means user acknowledged the duplicate and chose "Add anyway"
    insertPaper(true);
  }
});

// PUT update a paper (status, editing, etc)
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { 
    title, authors, year, source_db, 
    title_abstract_status, fulltext_status, exclusion_reason, doi_or_link, notes 
  } = req.body;

  // We need to fetch the existing paper first if some fields are not provided, 
  // but for simplicity we assume the client sends the full object or we do a dynamic update.
  // Let's do a dynamic update based on provided fields
  const fields = [];
  const values = [];
  
  const addField = (col, val) => {
    if (val !== undefined) {
      fields.push(`${col} = ?`);
      values.push(val);
    }
  };

  addField('title', title);
  addField('authors', authors);
  addField('year', year);
  addField('source_db', source_db);
  addField('title_abstract_status', title_abstract_status);
  addField('fulltext_status', fulltext_status);
  addField('exclusion_reason', exclusion_reason);
  addField('doi_or_link', doi_or_link);
  addField('notes', notes);

  if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });

  // Compute final_decision if statuses are provided
  if (title_abstract_status !== undefined && fulltext_status !== undefined) {
    let final_decision = 'pending';
    if (title_abstract_status === 'include' && fulltext_status === 'include') final_decision = 'include';
    else if (title_abstract_status === 'exclude' || fulltext_status === 'exclude') final_decision = 'exclude';
    
    fields.push('final_decision = ?');
    values.push(final_decision);
  }

  values.push(id);
  const query = `UPDATE papers SET ${fields.join(', ')} WHERE id = ?`;

  req.db.run(query, values, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Paper updated successfully', changes: this.changes });
  });
});

// DELETE a paper
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  req.db.run('DELETE FROM papers WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Paper deleted successfully', changes: this.changes });
  });
});

module.exports = router;
