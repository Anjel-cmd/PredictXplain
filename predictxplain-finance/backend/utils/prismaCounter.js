// Calculates PRISMA counts based on the papers table
function getPrismaCounts(db) {
  return new Promise((resolve, reject) => {
    const counts = {
      identified_total: 0,
      identified_db: 0,
      identified_manual: 0,
      duplicates_removed: 0,
      records_screened: 0,
      records_excluded: 0,
      fulltext_assessed: 0,
      fulltext_excluded: 0,
      fulltext_excluded_reasons: [],
      included: 0
    };

    db.serialize(() => {
      // Total identified
      db.get('SELECT COUNT(*) as c FROM papers', [], (err, row) => {
        if (err) return reject(err);
        counts.identified_total = row.c;
      });

      // Breakdowns by entry method
      db.get("SELECT COUNT(*) as c FROM papers WHERE entry_method = 'imported'", [], (err, row) => {
        counts.identified_db = row.c;
      });
      db.get("SELECT COUNT(*) as c FROM papers WHERE entry_method = 'manual'", [], (err, row) => {
        counts.identified_manual = row.c;
      });

      // Duplicates
      db.get("SELECT COUNT(*) as c FROM papers WHERE is_duplicate = 1", [], (err, row) => {
        counts.duplicates_removed = row.c;
      });

      // Records screened (non-duplicates)
      db.get("SELECT COUNT(*) as c FROM papers WHERE is_duplicate = 0", [], (err, row) => {
        counts.records_screened = row.c;
      });

      // Records excluded at title/abstract phase
      db.get("SELECT COUNT(*) as c FROM papers WHERE is_duplicate = 0 AND title_abstract_status = 'exclude'", [], (err, row) => {
        counts.records_excluded = row.c;
      });

      // Full text assessed (included at title/abstract phase)
      db.get("SELECT COUNT(*) as c FROM papers WHERE is_duplicate = 0 AND title_abstract_status = 'include'", [], (err, row) => {
        counts.fulltext_assessed = row.c;
      });

      // Full text excluded
      db.get("SELECT COUNT(*) as c FROM papers WHERE is_duplicate = 0 AND title_abstract_status = 'include' AND fulltext_status = 'exclude'", [], (err, row) => {
        counts.fulltext_excluded = row.c;
      });

      // Exclusion reasons breakdown
      db.all(`
        SELECT exclusion_reason, COUNT(*) as c 
        FROM papers 
        WHERE is_duplicate = 0 
          AND title_abstract_status = 'include' 
          AND fulltext_status = 'exclude' 
          AND exclusion_reason IS NOT NULL 
        GROUP BY exclusion_reason
      `, [], (err, rows) => {
        if (!err) {
          counts.fulltext_excluded_reasons = rows;
        }
      });

      // Final Included
      db.get("SELECT COUNT(*) as c FROM papers WHERE is_duplicate = 0 AND final_decision = 'include'", [], (err, row) => {
        if (err) return reject(err);
        counts.included = row.c;
        resolve(counts);
      });
    });
  });
}

module.exports = { getPrismaCounts };
