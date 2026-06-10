const mysql = require('mysql2/promise');

async function main() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'fitquest2026',
    database: 'fitness_gamification_admin'
  });
  
  const [rows] = await conn.query('SELECT id, username, password_hash FROM users LIMIT 1');
  console.log('User:', JSON.stringify(rows[0]));
  
  await conn.end();
}

main().catch(e => console.error(e));
