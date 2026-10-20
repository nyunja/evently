import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// SSL stays on for DATABASE_URL so hosted databases such as Neon keep working.
// Servers without SSL support (local or Docker Postgres) need DATABASE_SSL=false.
const useSsl = process.env.DATABASE_SSL !== 'false';

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    }
  : {
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: parseInt(process.env.DB_PORT || '5432'),
    };

const pool = new Pool(poolConfig);

pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

// An idle client loses its connection when the database restarts or drops it.
// The pool discards that client, and the next query opens a new one, so this is
// logged rather than treated as fatal.
pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client', err);
});

export default {
  query: (text: string, params?: any[]) => pool.query(text, params),
  pool,
};
