const Logs = require('../models/home');

exports.getCount = async (req, res, next) => {
  try {
    const [allChifres] = await Logs.fetchCountBoard();
    res.status(200).json(allChifres);

  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.getGraphiqueDonnees = async (req, res, next) => {
  try {
    const [objGraphique] = await Logs.getGraphiqueDonnees();
    res.status(200).json(['ok'])

  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
