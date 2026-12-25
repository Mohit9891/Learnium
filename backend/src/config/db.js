const mongoose = require('mongoose');

function connectionOptions(uri, production = process.env.NODE_ENV === 'production') {
  if (production) {
    const options = new URLSearchParams(uri.split('?')[1] || '');
    for (const [rawKey, rawValue] of options) {
      const key = rawKey.toLowerCase();
      const value = rawValue.toLowerCase();
      if ((['tls', 'ssl'].includes(key) && value === 'false') ||
          (['tlsallowinvalidcertificates', 'tlsallowinvalidhostnames', 'tlsinsecure'].includes(key) && value === 'true')) {
        throw new Error('Unsafe database TLS configuration');
      }
    }
  }
  return { ...(production ? { tls: true } : {}), serverSelectionTimeoutMS: 10000 };
}

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not defined in environment variables');
  try {
    await mongoose.connect(uri, connectionOptions(uri));
    console.log('MongoDB connected:', mongoose.connection.host);
  } catch (err) {
    console.error('MongoDB connection failed; check database connectivity and credentials');
    process.exit(1);
  }
}

module.exports = connectDB;
module.exports.connectionOptions = connectionOptions;
