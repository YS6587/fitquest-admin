// backend/tools/describe-table.cjs
// 查看数据库表结构的工具脚本

const mysql = require('mysql2/promise');

// 数据库连接配置
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'fitquest2026',
  database: 'fitness_gamification_admin',
};

async function describeTable(tableName) {
  let connection;
  try {
    // 创建数据库连接
    connection = await mysql.createConnection(dbConfig);
    console.log(`📋 查看 ${tableName} 表结构:\n`);

    // 执行 DESCRIBE 语句
    const [rows] = await connection.query(`DESCRIBE ${tableName}`);
    
    // 格式化输出
    console.log('Field'.padEnd(20) + 'Type'.padEnd(20) + 'Null'.padEnd(10) + 'Key'.padEnd(10) + 'Default'.padEnd(20) + 'Extra');
    console.log('-'.repeat(80));
    
    rows.forEach(row => {
      console.log(
        row.Field.padEnd(20) +
        row.Type.padEnd(20) +
        (row.Null || 'YES').padEnd(10) +
        (row.Key || '').padEnd(10) +
        (row.Default || 'NULL').toString().padEnd(20) +
        (row.Extra || '')
      );
    });

    console.log(`\n✅ 共 ${rows.length} 列`);
  } catch (error) {
    console.error('❌ 错误:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 主函数
async function main() {
  const tableName = process.argv[2] || 'tasks';
  await describeTable(tableName);
}

main().catch(console.error);
