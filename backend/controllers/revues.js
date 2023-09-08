const Revues = require('../models/revues');
const auth = require("../auth/auth");
const Lib = require("../util/lib");

exports.postRevues = async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/api/logout');
    }
    let values=Object.values(req.body);
    //console.log(Object.values(values));
    const postResponse = await Revues.post(values);
    res.status(201).json(postResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.putRevues = async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/api/logout');
    }
    let values=Object.values(req.body);
    //console.log(Object.values(values));
    const putResponse = await Revues.update(values);
    res.status(200).json(putResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.deleteRevues = async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/api/logout');
    }
    //console.log(req.params.id);
    const deleteResponse = await Revues.delete(req.params.id);
    res.status(200).json(deleteResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
exports.consulterRevues = async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/api/logout');
    }
    const [fichePeriodiques] = await Revues.consulter(req.params.id);
    res.status(200).json(fichePeriodiques);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
