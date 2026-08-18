const express = require('express');
const router = express.Router();
const { getPrismaCounts } = require('../utils/prismaCounter');

router.get('/prisma', async (req, res) => {
  try {
    const counts = await getPrismaCounts(req.db);
    res.json(counts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Breakdown of entry methods
router.get('/stats', (req, res) => {
  req.db.all("SELECT entry_method, COUNT(*) as count FROM papers GROUP BY entry_method", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

module.exports = router;
