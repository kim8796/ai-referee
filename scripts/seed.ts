import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  // Dynamic import to avoid mongoose model registration issues
  const { default: Role } = await import('../models/Role');
  const { ROLE_TEMPLATES } = await import('../lib/roles');

  await Role.deleteMany({});
  await Role.insertMany(ROLE_TEMPLATES);
  console.log(`Seeded ${ROLE_TEMPLATES.length} roles`);

  await mongoose.disconnect();
  console.log('Done');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
