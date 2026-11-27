const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'vine_family_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

const initializeDatabase = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'vine_family_db'}\``);
    await connection.end();
    
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, '..', 'sql', 'schema.sql');
    
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf8');
      const statements = schema.split(';').filter(s => s.trim().length > 0);
      
      for (const statement of statements) {
        if (statement.trim().toUpperCase().startsWith('CREATE') || 
            statement.trim().toUpperCase().startsWith('INSERT')) {
          try {
            await pool.query(statement);
          } catch (err) {
            if (!err.message.includes('already exists')) {
              console.warn('Schema warning:', err.message);
            }
          }
        }
      }
      console.log('✅ Database schema initialized');
    }
  } catch (err) {
    console.error('Database initialization error:', err.message);
  }
};

module.exports = { pool, initializeDatabase };
