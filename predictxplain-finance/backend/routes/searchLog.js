const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  req.db.all('SELECT * FROM search_log ORDER BY date_run DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { query_text, database_used, date_run, result_count, notes } = req.body;
  
  if (!query_text) return res.status(400).json({ error: 'Query text is required' });

  const query = `
    INSERT INTO search_log (query_text, database_used, date_run, result_count, notes)
    VALUES (?, ?, ?, ?, ?)
  `;
  
  req.db.run(query, [query_text, database_used, date_run, result_count, notes], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, message: 'Search log added' });
  });
});

router.delete('/:id', (req, res) => {
  req.db.run('DELETE FROM search_log WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Search log deleted' });
  });
});

module.exports = router;
