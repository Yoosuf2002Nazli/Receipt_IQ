const sqlite3 = require('sqlite3').verbose();

const DBSOURCE = "db.sqlite";

let db = new sqlite3.Database(DBSOURCE, (err) => {
  if (err) {
    console.error(err.message);
    throw err;
  } else {
    console.log('Connected to the SQLite database.');
    db.run(`CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username text, 
            password text, 
            CONSTRAINT username_un UNIQUE (username)
            )`, (err) => {
      if (err) {
        // Table already created
      } else {
        // Table just created, creating some rows
        const insert = 'INSERT INTO users (username, password) VALUES (?,?)';
        db.run(insert, ["admin", "admin"]);
        db.run(insert, ["user", "user"]);
      }
    });
  }
});

module.exports = db;
