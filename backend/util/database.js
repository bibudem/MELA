const mysql = require('mysql2');

const path = require('path');
const fs = require('fs');

// config.json est facultatif en développement local (variables DB_* de .env.local)
const configPath = path.join(__dirname, '..', 'config', 'config.json');
const config = fs.existsSync(configPath) ? require(configPath) : {};

// Les variables d'environnement (ex. backend/.env.local) ont priorité sur config.json
const pool = mysql.createPool({
  host: process.env.DB_HOST ?? config.host,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : config.port,
  user: process.env.DB_USER ?? config.user,
  database: process.env.DB_NAME ?? config.database,
  password: process.env.DB_PASSWORD ?? config.password,
});

module.exports = pool.promise();
