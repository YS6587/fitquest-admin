import { Sequelize } from 'sequelize';

const sequelize = new Sequelize('fitness_gamification_admin', 'root', 'fitquest2026', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false,
});

async function test() {
  try {
    // Insert a test task
    await sequelize.query(`
      INSERT INTO tasks (name, icon, \`desc\`, difficulty, xp, coins, estimated_time, steps, status, created_at, updated_at)
      VALUES ('每日俯卧撑挑战', '💪', '完成3组俯卧撑，每组15个', 2, 50, 20, '15分钟', '["热身5分钟","第一组15个"]', 'active', NOW(), NOW())
    `);

    const [rows] = await sequelize.query('SELECT id, name, icon, estimated_time FROM tasks');
    console.log('Tasks:', JSON.stringify(rows, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

test();
