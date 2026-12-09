const requiredVariables = [
  'DB_HOST',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME'
];
const missingVariables = requiredVariables.filter(
  variable => !process.env[variable]
);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing required database environment variables: ${missingVariables.join(', ')}`
  );
}

if (
  process.env.NODE_ENV === 'production' &&
  process.env.TIDB_ENABLE_SSL !== 'true'
) {
  throw new Error(
    'TIDB_ENABLE_SSL must be set to true in production to connect to TiDB securely'
  );
}

const databaseConfig = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  dialect: 'mysql'
};

module.exports = {
  development: databaseConfig,
  test: databaseConfig,
  production: {
    ...databaseConfig,
    dialectOptions: {
      ssl: {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
      }
    }
  }
};
