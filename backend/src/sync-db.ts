import { sequelize } from './config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function syncDatabase() {
  try {
    // Sync all models
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced successfully.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Unable to sync database:', error);
    process.exit(1);
  }
}

syncDatabase();
