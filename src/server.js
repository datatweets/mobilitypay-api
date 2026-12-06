const { createApp } = require('./app');
const { createDb } = require('./db');
const { seed } = require('./seed');

const db = createDb(process.env.DB_FILE || ':memory:');
if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n === 0) seed(db);

const port = process.env.PORT || 3000;
createApp(db).listen(port, () => console.log(`MobilityPay API listening on :${port}`));
