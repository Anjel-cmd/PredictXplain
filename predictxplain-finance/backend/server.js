const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, 'db', 'predictxplain-finance.db');

// Connect to SQLite
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Enable Foreign Keys
    db.run('PRAGMA foreign_keys = ON', (err) => {
      if (err) {
        console.error('Error enabling foreign keys:', err.message);
      } else {
        console.log('Foreign keys enabled.');
        
        // Initialize Schema
        const schemaPath = path.join(__dirname, 'db', 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        db.exec(schema, (err) => {
          if (err) {
            console.error('Error executing schema:', err.message);
          } else {
            console.log('Database schema initialized.');
          }
        });
      }
    });
  }
});

// Pass db instance to routes (we'll set this up next)
app.use((req, res, next) => {
  req.db = db;
  next();
});

// Simple test route
app.get('/api/ping', (req, res) => {
  res.json({ message: 'pong' });
});

// Routes
app.use('/api/papers', require('./routes/papers'));
app.use('/api/extraction', require('./routes/extraction'));
app.use('/api/import', require('./routes/import'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/analysis', require('./routes/analysis'));
app.use('/api/search-log', require('./routes/searchLog'));
app.use('/api/export', require('./routes/export'));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
