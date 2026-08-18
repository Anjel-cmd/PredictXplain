const express = require('express');
const router = express.Router();
const { unparse } = require('papaparse');

const exportTable = (req, res, tableName) => {
  req.db.all(`SELECT * FROM ${tableName}`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0) return res.status(404).send('No data to export');
    
    const csv = unparse(rows);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${tableName}_export.csv`);
    res.send(csv);
  });
};

router.get('/papers', (req, res) => exportTable(req, res, 'papers'));
router.get('/extraction', (req, res) => exportTable(req, res, 'extraction'));
router.get('/search_log', (req, res) => exportTable(req, res, 'search_log'));

module.exports = router;
