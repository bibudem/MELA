const Pret = require('../models/prets');
const auth = require("../auth/auth");
const Lib = require("../util/lib");

exports.postPrets = async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/login');
    }
    let values=Object.values(req.body);
    //console.log(Object.values(values));
    const postResponse = await Pret.post(values);
    res.status(201).json(postResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.putPrets = async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/login');
    }
    let values=Object.values(req.body);
    //console.log(values);
    const putResponse = await Pret.update(values);
    res.status(200).json(putResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.deletePrets = async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/login');
    }
    //console.log(req.params.id);
    const deleteResponse = await Pret.delete(req.params.id);
    res.status(200).json(deleteResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
exports.consulterPrets = async (req, res, next) => {
  try {
    const [fiche] = await Pret.consulter(req.params.id);
    res.status(200).json(fiche);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
