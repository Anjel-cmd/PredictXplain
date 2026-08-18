const stringSimilarity = require('string-similarity');

/**
 * Normalizes a string by lowercasing and removing punctuation
 */
function normalizeString(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/[^\w\s]|_/g, "").replace(/\s+/g, " ").trim();
}

/**
 * Checks if a paper is a potential duplicate against an array of existing papers.
 * Uses a ~90% similarity threshold on the normalized title.
 * @param {Object} newPaper - The paper to check (must have a title)
 * @param {Array} existingPapers - Array of papers from the DB
 * @returns {Object} { isDuplicate: boolean, matchedPaper: Object | null, similarityScore: number }
 */
function checkDuplicate(newPaper, existingPapers) {
  if (!newPaper.title) return { isDuplicate: false, matchedPaper: null, similarityScore: 0 };
  
  const threshold = 0.90;
  const normalizedNewTitle = normalizeString(newPaper.title);
  
  if (existingPapers.length === 0) {
    return { isDuplicate: false, matchedPaper: null, similarityScore: 0 };
  }

  const existingTitles = existingPapers.map(p => normalizeString(p.title) || ' ');
  const matchResult = stringSimilarity.findBestMatch(normalizedNewTitle, existingTitles);
  
  const bestMatch = matchResult.bestMatch;
  if (bestMatch.rating >= threshold) {
    return {
      isDuplicate: true,
      matchedPaper: existingPapers[bestMatch.bestMatchIndex],
      similarityScore: bestMatch.rating
    };
  }

  return { isDuplicate: false, matchedPaper: null, similarityScore: bestMatch.rating };
}

module.exports = {
  normalizeString,
  checkDuplicate
};
