import {Pool} from 'pg';
import {config} from 'dotenv';

config();

const pool = new Pool ({
    connectionString: process.env.DATABASE_TEST_URL,
    max: 20,
    idleTimeoutMillis: 300000
});

export default pool;