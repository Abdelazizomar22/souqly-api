const sanitizeUser = (userDocument) => {
  const user = userDocument.toObject ? userDocument.toObject() : userDocument;

  delete user.password;
  delete user.__v;

  return user;
};

module.exports = sanitizeUser;
