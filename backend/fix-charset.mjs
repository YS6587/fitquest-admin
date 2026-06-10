// Run this script to fix tasks table charset and clean corrupted data
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '3306', 10);
const dbName = process.env.DB_NAME || 'fitness_gamification_admin';
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || 'fitquest2026';

const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: dbHost,
  port: dbPort,
  dialect: 'mysql',
  logging: console.log,
});

async function fix() {
  try {
    console.log('Fixing tasks table charset...');

    // Fix table charset
    await sequelize.query(`ALTER TABLE tasks CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log('✅ Table charset converted to utf8mb4');

    // Fix column charsets
    await sequelize.query(`ALTER TABLE tasks MODIFY name VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL`);
    await sequelize.query(`ALTER TABLE tasks MODIFY icon VARCHAR(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await sequelize.query(`ALTER TABLE tasks MODIFY \`desc\` TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL`);
    await sequelize.query(`ALTER TABLE tasks MODIFY estimated_time VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await sequelize.query(`ALTER TABLE tasks MODIFY steps TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await sequelize.query(`ALTER TABLE tasks MODIFY tips TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await sequelize.query(`ALTER TABLE tasks MODIFY requirements TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log('✅ Column charsets fixed');

    // Delete corrupted data
    const [results] = await sequelize.query(`SELECT id, name, HEX(name) as hex_name FROM tasks`);
    console.log('Current tasks:', results);

    // Delete rows where name contains replacement character or is garbled
    for (const row of results) {
      const hexName = row.hex_name || '';
      // Check for common corruption patterns
      if (hexName.includes('FFFD') || hexName === '') {
        console.log(`Deleting corrupted row ${row.id}`);
        await sequelize.query(`DELETE FROM tasks WHERE id = ${row.id}`);
      }
    }
    console.log('✅ Corrupted data cleaned');

    console.log('\n🎉 All fixes applied!');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

fix();
