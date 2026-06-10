// backend/tools/migrate-tasks.js
// 为 tasks 表添加 type 和 category 列的迁移脚本

const mysql = require('mysql2/promise');

// 数据库连接配置
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'fitquest2026',
  database: 'fitness_gamification_admin',
};

async function migrate() {
  let connection;
  try {
    // 创建数据库连接
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功');

    // 1. 检查 tasks 表是否存在
    const [tables] = await connection.query(
      "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'fitness_gamification_admin' AND TABLE_NAME = 'tasks'"
    );
    if (tables.length === 0) {
      console.error('❌ tasks 表不存在');
      return;
    }
    console.log('✅ tasks 表存在');

    // 2. 检查 type 列是否已存在
    const [typeColumns] = await connection.query(
      "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'fitness_gamification_admin' AND TABLE_NAME = 'tasks' AND COLUMN_NAME = 'type'"
    );
    if (typeColumns.length > 0) {
      console.log('⚠️ type 列已存在，跳过添加');
    } else {
      // 添加 type 列
      await connection.query(
        "ALTER TABLE tasks ADD COLUMN type VARCHAR(20) DEFAULT 'daily' COMMENT 'Task type: daily, weekly, challenge, etc.' AFTER `desc`"
      );
      console.log('✅ 已添加 type 列');
    }

    // 3. 检查 category 列是否已存在
    const [categoryColumns] = await connection.query(
      "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'fitness_gamification_admin' AND TABLE_NAME = 'tasks' AND COLUMN_NAME = 'category'"
    );
    if (categoryColumns.length > 0) {
      console.log('⚠️ category 列已存在，跳过添加');
    } else {
      // 添加 category 列
      await connection.query(
        "ALTER TABLE tasks ADD COLUMN category VARCHAR(20) DEFAULT 'general' COMMENT 'Task category: general, fitness, nutrition, etc.' AFTER type"
      );
      console.log('✅ 已添加 category 列');
    }

    // 4. 创建索引（可选）
    try {
      await connection.query('CREATE INDEX idx_tasks_type ON tasks(type)');
      console.log('✅ 已创建 idx_tasks_type 索引');
    } catch (error) {
      if (error.message.includes('Duplicate')) {
        console.log('⚠️ idx_tasks_type 索引已存在');
      } else {
        console.error('❌ 创建 idx_tasks_type 索引失败:', error.message);
      }
    }

    try {
      await connection.query('CREATE INDEX idx_tasks_category ON tasks(category)');
      console.log('✅ 已创建 idx_tasks_category 索引');
    } catch (error) {
      if (error.message.includes('Duplicate')) {
        console.log('⚠️ idx_tasks_category 索引已存在');
      } else {
        console.error('❌ 创建 idx_tasks_category 索引失败:', error.message);
      }
    }

    // 5. 更新现有数据
    const [updateResult] = await connection.query(
      "UPDATE tasks SET type = 'daily' WHERE type IS NULL"
    );
    console.log(`✅ 已更新 ${updateResult.affectedRows} 条记录的 type 列`);

    const [updateCategoryResult] = await connection.query(
      "UPDATE tasks SET category = 'general' WHERE category IS NULL"
    );
    console.log(`✅ 已更新 ${updateCategoryResult.affectedRows} 条记录的 category 列`);

    console.log('🎉 数据库迁移完成！');
  } catch (error) {
    console.error('❌ 迁移失败:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 数据库连接已关闭');
    }
  }
}

// 运行迁移
migrate().catch(console.error);
