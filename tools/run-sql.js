// tools/run-sql.js
// 运行 SQL 脚本的工具脚本

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// 数据库连接配置
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'fitquest2026',
  database: 'fitness_gamification_admin',
};

async function runSqlFile(sqlFilePath) {
  let connection;
  try {
    // 创建数据库连接
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功');

    // 读取 SQL 文件
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    console.log(`📄 读取 SQL 文件: ${sqlFilePath}`);

    // 分割 SQL 语句（按分号分割）
    const sqlStatements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(`🔍 找到 ${sqlStatements.length} 条 SQL 语句`);

    // 逐条执行 SQL 语句
    for (let i = 0; i < sqlStatements.length; i++) {
      const stmt = sqlStatements[i];
      if (stmt.startsWith('SELECT') && stmt.includes('Migration completed')) {
        // 最后一条 SELECT 语句，用于验证
        const [rows] = await connection.query(stmt);
        console.log('✅', rows[0]?.result || '完成');
      } else {
        try {
          await connection.query(stmt);
          console.log(`✅ [${i + 1}/${sqlStatements.length}] ${stmt.substring(0, 50)}...`);
        } catch (error) {
          console.error(`❌ [${i + 1}/${sqlStatements.length}] ${error.message}`);
          console.error(`   SQL: ${stmt.substring(0, 100)}...`);
        }
      }
    }

    console.log('🎉 SQL 脚本执行完成');
  } catch (error) {
    console.error('❌ 错误:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 数据库连接已关闭');
    }
  }
}

// 主函数
async function main() {
  const sqlFilePath = process.argv[2];
  if (!sqlFilePath) {
    console.error('用法: node tools/run-sql.js <sql-file-path>');
    process.exit(1);
  }

  const fullPath = path.resolve(sqlFilePath);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ SQL 文件不存在: ${fullPath}`);
    process.exit(1);
  }

  await runSqlFile(fullPath);
}

main().catch(console.error);
