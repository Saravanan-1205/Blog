import 'dotenv/config';
import { connectDatabase } from './config/db.js';
import { ensureDefaultCategories } from './config/defaultCategories.js';
await connectDatabase();
await ensureDefaultCategories();
console.log('Default categories are ready.');
process.exit(0);
