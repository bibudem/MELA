const Log = require('../models/log');

// Ajouter un journal (log)
exports.addLog = async (req, res, next) => {
  try {
    let values = Object.values(req.body);
    const postResponse = await Log.addLog(values);

    res.status(201).json(postResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

// Supprimer un journal (log) par ID
exports.deleteLog = async (req, res, next) => {
  try {
    const deleteResponse = await Log.deleteFond(req.params.id);
    res.status(200).json(deleteResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

// Récupérer tous les journaux (logs)
exports.allLog = async (req, res, next) => {
  try {
    const [all] = await Log.allLog();
    res.status(200).json(all);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
