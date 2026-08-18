const express = require('express');
const router = express.Router();

// Get publications by year (only included papers)
router.get('/yearly', (req, res) => {
  const query = `
    SELECT year, COUNT(*) as count
    FROM papers
    WHERE final_decision = 'include' AND year IS NOT NULL
    GROUP BY year
    ORDER BY year ASC
  `;
  req.db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// XAI Method vs Sub-domain frequency
router.get('/xai-subdomain', (req, res) => {
  const query = `
    SELECT xai_method, sub_domain, COUNT(*) as count
    FROM extraction
    WHERE xai_method IS NOT NULL AND xai_method != ''
      AND sub_domain IS NOT NULL AND sub_domain != ''
    GROUP BY xai_method, sub_domain
  `;
  req.db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Predictive Model vs Sub-domain frequency
router.get('/model-subdomain', (req, res) => {
  const query = `
    SELECT predictive_model, sub_domain, COUNT(*) as count
    FROM extraction
    WHERE predictive_model IS NOT NULL AND predictive_model != ''
      AND sub_domain IS NOT NULL AND sub_domain != ''
    GROUP BY predictive_model, sub_domain
  `;
  req.db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

module.exports = router;
