
module.exports = (req, res, next) => {
  const token = req.session?.token;
  const user = token && req.session?.passport?.user?.[token];

  if (!token || !user || user.length === 0) {
    return res.status(401).json({ message: 'Non autorisé. Veuillez vous connecter.' });
  }
  next();
};
