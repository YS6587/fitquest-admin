import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function executeSQLFile() {
  let connection;

  try {
    // Read SQL file
    const sqlFilePath = path.join(__dirname, 'seed-product-permissions.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

    // Create database connection
    connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: 'fitquest2026',
      database: 'fitness_gamification',
      multipleStatements: true, // Enable multiple statements
    });

    console.log('Database connection established successfully.');

    // Execute SQL file
    console.log('Executing SQL file...');
    const [results] = await connection.query(sqlContent);
    console.log('SQL file executed successfully.');

    // Log results
    if (Array.isArray(results)) {
      results.forEach((result, index) => {
        if (result.affectedRows !== undefined) {
          console.log(`Statement ${index + 1}: ${result.affectedRows} rows affected`);
        }
      });
    }
  } catch (error) {
    console.error('Error executing SQL file:', error.message);
    if (error.sql) {
      console.error('SQL:', error.sql);
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

executeSQLFile();
