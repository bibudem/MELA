const Monographies = require('../models/monographies');
const auth = require("../auth/auth");
const Lib = require("../util/lib");

exports.getAll = async (req, res, next) => {
  try {

    const [all] = await Monographies.fetchAll();
    res.status(200).json(all);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.getAllFournisseurs = async (req, res, next) => {
  try {

    const [allFournisseurs] = await Monographies.fetchAllFournisseurs();
    res.status(200).json(allFournisseurs);

  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
