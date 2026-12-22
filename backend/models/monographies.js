const db = require('../util/database');

module.exports = class Monographies {

  /**
   * Récupère toutes les monographies, films et prêts.
   * Le paramètre typeRessource ('monographie' | 'film' | 'pret' | '')
   * exclut dynamiquement les blocs UNION non pertinents pour éviter
   * un full-scan inutile sur les tables non ciblées.
   */
  static fetchAll(page = 1, pageSize = 50, search = '', sortBy = 'id', sortDir = 'asc', typeRessource = '') {
    const offset = (page - 1) * pageSize;
    const searchPattern = search ? `%${search}%` : '%';

    if (sortBy.includes(' ')) sortBy = sortBy.split(' ')[0];
    const safeSortDir = (sortDir && sortDir.toLowerCase() === 'desc') ? 'DESC' : 'ASC';

    // Pour dateMod : utilise max(dateAj, dateMod) pour que les items sans
    // modification (dateMod NULL) soient triés par leur date d'ajout,
    // aligné avec la valeur affichée dans la colonne dateDerniere.
    const sortExpressions = {
      'id':     'id',
      'titre':  'titre',
      'dateAj': 'dateAj',
      'dateMod': "GREATEST(COALESCE(dateMod, '0000-00-00'), COALESCE(dateAj, '0000-00-00'))"
    };
    const safeSortExpr = sortExpressions[sortBy] || 'id';

    const inclMono  = !typeRessource || typeRessource === 'monographie';
    const inclFilm  = !typeRessource || typeRessource === 'film';
    const inclPret  = !typeRessource || typeRessource === 'pret';

    const parts  = [];
    const params = [];

    if (inclMono) {
      parts.push(`
        SELECT
          m.idRevue AS id, m.titre, m.forme, 'monographie' AS source,
          lm.nom AS modeAchatNom, m.fournisseur, m.editeur, m.typeAcquisition,
          m.dateA AS dateAj, m.dateM AS dateMod,
          m.ISBN, m.EISBN, NULL AS kanopyID
        FROM tbl_monographies m
        LEFT JOIN lst_modes lm ON m.modeAchat = lm.id
        WHERE m.idRevue LIKE ?
          OR m.titre LIKE ?
          OR lm.nom LIKE ?
          OR m.editeur LIKE ?
          OR m.fournisseur LIKE ?
          OR m.ISBN LIKE ?
          OR m.EISBN LIKE ?
          OR DATE_FORMAT(m.dateA, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(m.dateM, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(m.dateA, '%Y-%m-%d') LIKE ?
          OR DATE_FORMAT(m.dateM, '%Y-%m-%d') LIKE ?`);
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    if (inclFilm) {
      parts.push(`
        SELECT
          f.idFilm AS id, f.titre, f.forme, 'film' AS source,
          lm.nom AS modeAchatNom, NULL AS fournisseur, NULL AS editeur, NULL AS typeAcquisition,
          f.dateA AS dateAj, f.dateM AS dateMod,
          NULL AS ISBN, NULL AS EISBN, f.kanopyID
        FROM tbl_films f
        LEFT JOIN lst_modes lm ON f.modeAchat = lm.id
        WHERE f.idFilm LIKE ?
          OR f.titre LIKE ?
          OR lm.nom LIKE ?
          OR DATE_FORMAT(f.dateA, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(f.dateM, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(f.dateA, '%Y-%m-%d') LIKE ?
          OR DATE_FORMAT(f.dateM, '%Y-%m-%d') LIKE ?`);
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    if (inclPret) {
      parts.push(`
        SELECT
          p.idPret AS id, p.titre, p.forme, 'pret' AS source,
          lm.nom AS modeAchatNom, NULL AS fournisseur, p.editeur, NULL AS typeAcquisition,
          p.dateA AS dateAj, p.dateM AS dateMod,
          p.ISBN, NULL AS EISBN, NULL AS kanopyID
        FROM tbl_prets p
        LEFT JOIN lst_modes lm ON p.modeAchat = lm.id
        WHERE p.idPret LIKE ?
          OR p.titre LIKE ?
          OR lm.nom LIKE ?
          OR p.editeur LIKE ?
          OR p.ISBN LIKE ?
          OR DATE_FORMAT(p.dateA, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(p.dateM, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(p.dateA, '%Y-%m-%d') LIKE ?
          OR DATE_FORMAT(p.dateM, '%Y-%m-%d') LIKE ?`);
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    const sql = `
      ${parts.join('\n      UNION ALL\n')}
      ORDER BY ${safeSortExpr} ${safeSortDir}
      LIMIT ? OFFSET ?
    `;

    params.push(pageSize, offset);
    return db.execute(sql, params);
  }

  static countAll(search = '', typeRessource = '') {
    const searchPattern = search ? `%${search}%` : '%';

    const inclMono = !typeRessource || typeRessource === 'monographie';
    const inclFilm = !typeRessource || typeRessource === 'film';
    const inclPret = !typeRessource || typeRessource === 'pret';

    const parts  = [];
    const params = [];

    if (inclMono) {
      parts.push(`
        SELECT 1 FROM tbl_monographies m
        LEFT JOIN lst_modes lm ON m.modeAchat = lm.id
        WHERE m.idRevue LIKE ?
          OR m.titre LIKE ?
          OR lm.nom LIKE ?
          OR m.editeur LIKE ?
          OR m.fournisseur LIKE ?
          OR m.ISBN LIKE ?
          OR m.EISBN LIKE ?
          OR DATE_FORMAT(m.dateA, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(m.dateM, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(m.dateA, '%Y-%m-%d') LIKE ?
          OR DATE_FORMAT(m.dateM, '%Y-%m-%d') LIKE ?`);
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    if (inclFilm) {
      parts.push(`
        SELECT 1 FROM tbl_films f
        LEFT JOIN lst_modes lm ON f.modeAchat = lm.id
        WHERE f.idFilm LIKE ?
          OR f.titre LIKE ?
          OR lm.nom LIKE ?
          OR DATE_FORMAT(f.dateA, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(f.dateM, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(f.dateA, '%Y-%m-%d') LIKE ?
          OR DATE_FORMAT(f.dateM, '%Y-%m-%d') LIKE ?`);
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    if (inclPret) {
      parts.push(`
        SELECT 1 FROM tbl_prets p
        LEFT JOIN lst_modes lm ON p.modeAchat = lm.id
        WHERE p.idPret LIKE ?
          OR p.titre LIKE ?
          OR lm.nom LIKE ?
          OR p.editeur LIKE ?
          OR p.ISBN LIKE ?
          OR DATE_FORMAT(p.dateA, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(p.dateM, '%d/%m/%Y') LIKE ?
          OR DATE_FORMAT(p.dateA, '%Y-%m-%d') LIKE ?
          OR DATE_FORMAT(p.dateM, '%Y-%m-%d') LIKE ?`);
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    const sql = `SELECT COUNT(*) AS total FROM (${parts.join('\n      UNION ALL\n')}) AS combined`;
    return db.execute(sql, params);
  }
};
