// Persistencia con SQLite. Por defecto usa memoria (ideal para pruebas);
// el servidor pasa un archivo real para que los datos sobrevivan a los reinicios.
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

function createDb(file = ':memory:') {
  if (file !== ':memory:') {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS tareas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      completada INTEGER NOT NULL DEFAULT 0,
      creada_en TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
  return db;
}

module.exports = { createDb };
