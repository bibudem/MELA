const Monographies = require('../models/monographies');

// Whitelist des colonnes autorisées pour le tri (sécurité SQL injection)
const ALLOWED_SORT_COLUMNS = {
  'numero': 'id',
  'id': 'id',
  'titre': 'titre',
  'modeAchat': 'modeAchatNom',
  'ISBN': 'ISBN',
  'EISBN': 'EISBN',
  'fournisseur': 'fournisseur',
  'editeur': 'editeur',
  'kanopyID': 'kanopyID',
  'typeAcquisition': 'typeAcquisition',
  'dateDerniereModif': 'dateMod'
};

exports.getAll = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.max(1, parseInt(req.query.pageSize) || 50);
    const search = req.query.search ? req.query.search.trim() : '';
    
    // Valider sortBy (whitelist) - par défaut 'id'
    const sortByInput = req.query.sortBy || 'id';
    const sortBy = ALLOWED_SORT_COLUMNS[sortByInput] || 'id';
    
    // Valider sortDir (asc/desc) - par défaut 'asc'
    const sortDir = req.query.sortDir && req.query.sortDir.toLowerCase() === 'desc' ? 'desc' : 'asc';

    // Valider typeRessource (whitelist)
    const allowedTypes = ['monographie', 'film', 'pret'];
    const typeRessource = allowedTypes.includes(req.query.typeRessource) ? req.query.typeRessource : '';

    const [data] = await Monographies.fetchAll(page, pageSize, search, sortBy, sortDir, typeRessource);
    const [countResult] = await Monographies.countAll(search, typeRessource);
    const totalItems = countResult[0].total;

    res.status(200).json({
      data: data,
      totalItems: totalItems,
      page: page,
      pageSize: pageSize,
      search: search,
      sortBy: sortByInput,
      sortDir: sortDir
    });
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
