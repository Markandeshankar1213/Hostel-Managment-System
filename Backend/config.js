require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/app',
  JWT_SECRET: process.env.JWT_SECRET || 'Harryisagoodb$oy',
  ADMIN_JWT_SECRET: process.env.ADMIN_JWT_SECRET || 'Th!siskeyfor@dm1s',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  PYTHON_SERVICE_URL: (process.env.PYTHON_SERVICE_URL || 'http://127.0.0.1:8085').trim().replace(/\/+$/, ''),
  PUBLIC_BACKEND_URL: (process.env.PUBLIC_BACKEND_URL || '').trim().replace(/\/+$/, ''),
  CORS_ORIGIN: process.env.CORS_ORIGIN || true,
  ENABLE_GEOFENCE: String(process.env.ENABLE_GEOFENCE || 'false').toLowerCase() === 'true',
};
