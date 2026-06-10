import { sequelize } from '../config/database.js';
import fs from 'fs';
import path from 'path';
const sqlDir = __dirname + '/../sql';
const sqlFiles = fs.readdirSync(sqlDir).filter(f => f.endsWith('.sql')).sort();
async function runSqlScripts() {
    for (const file of sqlFiles) {
        console.log(`Running ${file}...`);
        const sql = fs.readFileSync(path.join(sqlDir, file), 'utf8');
        const statements = sql.split(';').filter(s => s.trim().length > 0);
        for (const stmt of statements) {
            try {
                await sequelize.query(stmt);
            }
            catch (e) {
                console.error(`Error in ${file}:`, e.message);
            }
        }
    }
    console.log('Done!');
    process.exit(0);
}
runSqlScripts();
//# sourceMappingURL=init-db.js.map