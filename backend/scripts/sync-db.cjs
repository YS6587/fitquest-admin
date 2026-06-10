const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'fitquest2026',
  database: 'fitness_gamification_admin', // 使用新数据库避免与原FitQuest冲突
  multipleStatements: true, // 允许执行多条SQL
};

async function runSqlFile(connection, filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  try {
    console.log(`Running ${path.basename(filePath)}...`);
    await connection.query(sql);
    console.log(`✅ ${path.basename(filePath)} completed`);
  } catch (err) {
    console.error(`❌ Error in ${path.basename(filePath)}:`, err.message);
    throw err;
  }
}

async function main() {
  const sqlDir = path.join(__dirname, '..', 'sql');
  const sqlFiles = fs.readdirSync(sqlDir)
    .filter(f => f.endsWith('.sql'))
    .sort(); // 按文件名排序: 001, 002, ...

  console.log('SQL files to run:', sqlFiles);
  console.log('Connecting to MySQL (without database)...');

  // 先连接 MySQL 服务器（不指定数据库），创建数据库
  const rootConfig = { ...dbConfig, database: undefined };
  const rootConn = await mysql.createConnection(rootConfig);
  
  try {
    console.log('Creating database fitness_gamification_admin if not exists...');
    await rootConn.query('CREATE DATABASE IF NOT EXISTS fitness_gamification_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    await rootConn.end();
    
    console.log('Connecting to fitness_gamification_admin...');
    const connection = await mysql.createConnection(dbConfig);
    
    // Disable foreign key checks
    console.log('Disabling foreign key checks...');
    await connection.query('SET FOREIGN_KEY_CHECKS=0');
    
    // Run all SQL files
    for (const file of sqlFiles) {
      const filePath = path.join(sqlDir, file);
      await runSqlFile(connection, filePath);
    }
    
    // Re-enable foreign key checks
    console.log('Re-enabling foreign key checks...');
    await connection.query('SET FOREIGN_KEY_CHECKS=1');
    
    console.log('\n🎉 All SQL scripts executed successfully!');
    console.log('Database fitness_gamification_admin initialized.');
    await connection.end();
  } catch (err) {
    console.error('Error during initialization:', err.message);
    throw err;
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
