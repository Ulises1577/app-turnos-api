import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/black_fade';

export const config = {
  port: process.env.PORT || 3000,
  dbConnection: uri,
  mongoUri: uri,
};

export default config;