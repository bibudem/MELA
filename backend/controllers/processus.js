const Processus = require('../models/processus');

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

exports.getAllDetailsProcessusPagines = async (req, res, next) => {
  try {
    const id       = req.params.id;
    const page     = Math.max(1, parseInt(req.query.page)  || 1);
    const limit    = Math.max(1, parseInt(req.query.limit) || 25);
    const recherche = (req.query.recherche || '').trim();
    const sortBy   = req.query.sortBy  || 'id_details';
    const sortDir  = req.query.sortDir || 'desc';

    const result = await Processus.getAllDetailsProcessusPagines(id, page, limit, recherche, sortBy, sortDir);
    res.status(200).json(result);
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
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



function normalizeInput(values, fields) {
  if (Array.isArray(values)) {
    return values;
  }

  const record = values || {};
  return fields.map((field) => {
    const value = record[field];
    return value === undefined || value === null ? '-' : value;
  });
}

exports.postLotMonographies= async (req, res, next) => {
  try {
    const payload = Array.isArray(req.body) ? req.body : [req.body];
    let processed = 0;
    const failed = [];

    for (let index = 0; index < payload.length; index++) {
      const item = payload[index];
      try {
        const values = normalizeInput(item, ['modeAchat','titre','ISBN','EISBN','auteur','editeur','edition','fournisseur','sujet','plateforme','publicationEnLigne','nbrExemplaire','nbrUsagers','DOI','type','responsabilite','typeAcquisition','prix','periodeBudgetaire','dateAcquisition','bibliotheque','fond','PO','note']);
        await Processus.postMonographies(values);
        processed++;
      } catch (itemErr) {
        failed.push({ index, titre: item?.titre, ISBN: item?.ISBN, EISBN: item?.EISBN, message: itemErr.message });
      }
    }

    res.status(201).json({ processed, failed });
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.postLotFilms= async (req, res, next) => {
  try {
    const payload = Array.isArray(req.body) ? req.body : [req.body];
    let processed = 0;
    const failed = [];

    for (let index = 0; index < payload.length; index++) {
      const item = payload[index];
      try {
        const values = normalizeInput(item, ['modeAchat','titre','kanopyID','realisateur','production','annee','debutLicence','finLicence','statut','note']);
        await Processus.postFilms(values);
        processed++;
      } catch (itemErr) {
        failed.push({ index, titre: item?.titre, kanopyID: item?.kanopyID, message: itemErr.message });
      }
    }

    res.status(201).json({ processed, failed });
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.postLotPrets= async (req, res, next) => {
  try {
    const payload = Array.isArray(req.body) ? req.body : [req.body];
    let processed = 0;
    const failed = [];

    for (let index = 0; index < payload.length; index++) {
      const item = payload[index];
      try {
        const values = normalizeInput(item, ['modeAchat','titre','auteur','editeur','ISBN','format','prix','nombrePretAutorises','nombrePretSimulAutorises','dateAcquisition','dateExpiration','dateEpuisement','exemplairesActifs','statut','note']);
        await Processus.postPrets(values);
        processed++;
      } catch (itemErr) {
        failed.push({ index, titre: item?.titre, ISBN: item?.ISBN, message: itemErr.message });
      }
    }

    res.status(201).json({ processed, failed });
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
exports.ajoutProcessus=  async (req, res, next) => {
  try {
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
    const deleteResponse = await Processus.delete(req.params.id);
    res.status(200).json(deleteResponse);
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};


