const requiredEnvironmentVariables = [
  'NODE_ENV',
  'PORT',
  'MONGODB_URI',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'JWT_ACCESS_EXPIRES_IN',
  'JWT_REFRESH_EXPIRES_IN',
  'BCRYPT_SALT_ROUNDS',
  'APP_NAME',
  'CLIENT_URL'
];

const validateEnvironment = () => {
  const missingVariables = requiredEnvironmentVariables.filter(function (variableName) {
    return !process.env[variableName];
  });

  if (missingVariables.length > 0) {
    throw new Error('Missing required environment variables: ' + missingVariables.join(', '));
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS);
  const port = Number(process.env.PORT);

  if (!Number.isInteger(saltRounds) || saltRounds < 12) {
    throw new Error('BCRYPT_SALT_ROUNDS must be an integer greater than or equal to 12.');
  }

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('PORT must be a valid positive integer.');
  }

  return {
    nodeEnv: process.env.NODE_ENV,
    port: port,
    mongodbUri: process.env.MONGODB_URI,
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
    bcryptSaltRounds: saltRounds,
    appName: process.env.APP_NAME,
    clientUrl: process.env.CLIENT_URL,
    smtpHost: process.env.SMTP_HOST,
    smtpPort: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : null,
    smtpSecure: process.env.SMTP_SECURE === 'true',
    smtpUser: process.env.SMTP_USER,
    smtpPass: process.env.SMTP_PASS,
    smtpFrom: process.env.SMTP_FROM
  };
};

module.exports = validateEnvironment;
