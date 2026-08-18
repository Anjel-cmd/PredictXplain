const express = require('express');
const router = express.Router();

// GET all extraction records, joined with paper titles
router.get('/', (req, res) => {
  const query = `
    SELECT e.*, p.title as paper_title, p.authors, p.year 
    FROM extraction e
    JOIN papers p ON e.paper_id = p.id
    ORDER BY e.updated_at DESC
  `;
  req.db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Auto-populate missing extraction rows for included papers
router.post('/sync', (req, res) => {
  const query = `
    INSERT INTO extraction (paper_id)
    SELECT id FROM papers 
    WHERE final_decision = 'include' 
      AND id NOT IN (SELECT paper_id FROM extraction)
  `;
  req.db.run(query, [], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Sync complete', added: this.changes });
  });
});

// PUT update an extraction row
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { 
    sub_domain, predictive_model, xai_method, dataset, 
    explanation_type, explanation_evaluated, regulatory_context, 
    key_findings, limitations 
  } = req.body;

  const query = `
    UPDATE extraction SET 
      sub_domain = ?, predictive_model = ?, xai_method = ?, dataset = ?, 
      explanation_type = ?, explanation_evaluated = ?, regulatory_context = ?, 
      key_findings = ?, limitations = ?
    WHERE id = ?
  `;

  req.db.run(query, [
    sub_domain, predictive_model, xai_method, dataset, 
    explanation_type, explanation_evaluated, regulatory_context, 
    key_findings, limitations, id
  ], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Extraction updated successfully', changes: this.changes });
  });
});

// DELETE an extraction row
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  req.db.run('DELETE FROM extraction WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Extraction deleted successfully', changes: this.changes });
  });
});

module.exports = router;
