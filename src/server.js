const dotenv = require('dotenv');

dotenv.config();

const app = require('./app');
const validateEnvironment = require('./config/env');
const connectDatabase = require('./config/database');

const startServer = async () => {
  try {
    const environment = validateEnvironment();

    await connectDatabase(environment.mongodbUri);

    app.listen(environment.port, () => {
      console.log(`${environment.appName} is running on port ${environment.port} in ${environment.nodeEnv} mode.`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();