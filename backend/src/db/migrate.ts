import fs from 'fs';
import path from 'path';
import { db } from '../config/database';

async function migrate() {
  console.log('[Migrate] Running schema...');
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await db.query(sql);
  console.log('[Migrate] Schema applied successfully.');
  process.exit(0);
}

migrate().catch((err) => {
  console.error('[Migrate] Error:', err);
  process.exit(1);
});
