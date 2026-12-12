const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL missing');
  const client = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
  await client.connect();

  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await client.query(sql);
  console.log('schema ok');

  const email = (process.env.ADMIN_EMAIL || 'ahmeddev374@gmail.com').toLowerCase();
  const name = process.env.ADMIN_NAME || 'أحمد بيومي';
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error('ADMIN_PASSWORD missing');

  const { hashPassword } = require('../lib/auth-node');
  const hash = hashPassword(password);
  const res = await client.query(
    `insert into users (email, password_hash, name, is_admin)
     values ($1,$2,$3,true)
     on conflict (email) do update set password_hash = excluded.password_hash, is_admin = true, name = excluded.name
     returning id, email, name, is_admin`,
    [email, hash, name]
  );
  console.log('admin ready:', JSON.stringify(res.rows[0]));
  await client.end();
}

main().catch((e) => {
  console.error('setup failed:', e.message);
  process.exit(1);
});
