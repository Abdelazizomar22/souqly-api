const nodemailer = require('nodemailer');

const getTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const sendWelcomeEmail = async (user) => {
  const transporter = getTransporter();

  if (!transporter || !process.env.SMTP_FROM) {
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: user.email,
    subject: 'Welcome to ' + process.env.APP_NAME,
    text: 'Hello ' + user.name + ', welcome to ' + process.env.APP_NAME + '.'
  });
};

module.exports = {
  sendWelcomeEmail
};
