const mongoose = require('mongoose');

const connectDatabase = async (mongodbUri) => {
  await mongoose.connect(mongodbUri);
  console.log('MongoDB connection established successfully.');
};

module.exports = connectDatabase;