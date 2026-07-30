import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('battleship.db', (err) => {
    if (err) {
        console.error('Database opening error:', err.message);
        throw err;
    }

    console.log('Connected to battleship.db database file.');

    db.run('PRAGMA foreign_keys = ON;');
});

export const executeQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) {
                return reject(err);
            }

            resolve(rows);
        });
    });
};

export const executeRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) {
                return reject(err);
            }

            resolve({
                id: this.lastID,
                changes: this.changes,
            });
        });
    });
};

export default db;