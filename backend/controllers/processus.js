const Processus = require('../models/processus');
const Lib = require("../util/lib");

exports.getAllProcessus = async (req, res, next) => {
  try {

    const [allProcessus] = await Processus.fetchAll();
    res.status(200).json(allProcessus);

  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
exports.getAllDetailsProcessus = async (req, res, next) => {
  try {

    const [allProcessusDetails] = await Processus.getAllDetailsProcessus(req.params.id);

    res.status(200).json(allProcessusDetails);

  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
exports.getLastIdProcessus = async (req, res, next) => {
  try {

    const [lastIdProcessus] = await Processus.getLastIdProcessus();
    res.status(200).json(lastIdProcessus);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};



exports.postLotMonographies= async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/login');
    }
    let values=Object.values(req.body);
    //console.log(values);
    const postResponse = await Processus.postMonographies(values);
    res.status(201).json(postResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.postLotFilms= async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/login');
    }
    let values=Object.values(req.body);
    const postResponse = await Processus.postFilms(values);
    res.status(201).json(postResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.postLotPrets= async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/login');
    }
    let values=Object.values(req.body);
    const postResponse = await Processus.postPrets(values);
    res.status(201).json(postResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
exports.ajoutProcessus=  async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/login');
    }
    let values=Object.values(req.body);

    const addProcessus = await Processus.ajoutProcessus(values);
    res.status(201).json(addProcessus);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.deleteProcessus = async (req, res, next) => {
  try {
    if(Lib.userConnect(req).length==0){
      res.redirect('/login');
    }
    const deleteResponse = await Processus.delete(req.params.id);
    res.status(200).json(deleteResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};


