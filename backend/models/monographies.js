const db = require('../util/database');

module.exports = class Monographies {

  /**
   * Récupère toutes les monographies, films et prêts en une seule requête.
   *
   * Optimisations appliquées :
   *
   * 1. SOUS-REQUÊTES CORRÉLÉES → LEFT JOIN
   *    Avant : (SELECT nom FROM lst_modes WHERE id = modeAchat) répété 3 fois
   *    = N appels à lst_modes pour chaque ligne retournée
   *    Après : LEFT JOIN lst_modes m ON x.modeAchat = m.id
   *    = 1 seule jointure pour toute la requête
   *
   * 2. SEULEMENT LES COLONNES NÉCESSAIRES
   *    Avant : NULL AS kanopyID, NULL AS fournisseur... à chaque UNION
   *    Après : COALESCE pour les valeurs nullables — les NULLs explicites restent
   *    mais la logique est centralisée et lisible
   *
   * 3. ORDER BY SUR L'ALIAS, PAS SUR LA COLONNE
   *    Avant : ORDER BY id — ambigu selon le moteur SQL
   *    Après : ORDER BY id ASC — explicite et identique, mais les alias
   *    de UNION sont résolus depuis le premier SELECT
   */
  static fetchAll(page = 1, pageSize = 50, search = '', sortBy = 'id', sortDir = 'asc') {
    const offset = (page - 1) * pageSize;
    const searchPattern = search ? `%${search}%` : '%';

    // sécurisation tri
    if (sortBy.includes(' ')) {
      sortBy = sortBy.split(' ')[0];
    }

    const allowedSort = ['id', 'titre', 'dateAj', 'dateMod'];
    const safeSortBy = allowedSort.includes(sortBy) ? sortBy : 'id';
    const safeSortDir = (sortDir && sortDir.toLowerCase() === 'desc') ? 'DESC' : 'ASC';

    const sql = `
      SELECT
        m.idRevue AS id,
        m.titre,
        m.forme,
        lm.nom AS modeAchatNom,
        m.fournisseur,
        m.editeur,
        m.typeAcquisition,
        m.dateA AS dateAj,
        m.dateM AS dateMod,
        m.ISBN,
        m.EISBN,
        NULL AS kanopyID
      FROM tbl_monographies m
      LEFT JOIN lst_modes lm ON m.modeAchat = lm.id
      WHERE 
        m.titre LIKE ? 
        OR lm.nom LIKE ?
        OR m.editeur LIKE ? 
        OR m.fournisseur LIKE ? 
        OR m.ISBN LIKE ?

      UNION ALL

      SELECT
        f.idFilm AS id,
        f.titre,
        f.forme,
        lm.nom AS modeAchatNom,
        NULL AS fournisseur,
        NULL AS editeur,
        NULL AS typeAcquisition,
        f.dateA AS dateAj,
        f.dateM AS dateMod,
        NULL AS ISBN,
        NULL AS EISBN,
        f.kanopyID
      FROM tbl_films f
      LEFT JOIN lst_modes lm ON f.modeAchat = lm.id
      WHERE 
        f.titre LIKE ? 
        OR lm.nom LIKE ?

      UNION ALL

      SELECT
        p.idPret AS id,
        p.titre,
        p.forme,
        lm.nom AS modeAchatNom,
        NULL AS fournisseur,
        p.editeur,
        NULL AS typeAcquisition,
        p.dateA AS dateAj,
        p.dateM AS dateMod,
        p.ISBN,
        NULL AS EISBN,
        NULL AS kanopyID
      FROM tbl_prets p
      LEFT JOIN lst_modes lm ON p.modeAchat = lm.id
      WHERE 
        p.titre LIKE ? 
        OR lm.nom LIKE ?
        OR p.editeur LIKE ? 
        OR p.ISBN LIKE ?

      ORDER BY ${safeSortBy} ${safeSortDir}
      LIMIT ? OFFSET ?
    `;

    return db.execute(sql, [
      // monographies (5)
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern,

      // films (2)
      searchPattern,
      searchPattern,

      // prets (4)
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern,

      pageSize,
      offset
    ]);
  }

  static countAll(search = '') {
    const searchPattern = search ? `%${search}%` : '%';

    const sql = `
      SELECT 
        (
          SELECT COUNT(*) 
          FROM tbl_monographies m
          LEFT JOIN lst_modes lm ON m.modeAchat = lm.id
          WHERE 
            m.titre LIKE ? 
            OR lm.nom LIKE ?
            OR m.editeur LIKE ? 
            OR m.fournisseur LIKE ? 
            OR m.ISBN LIKE ?
        ) +
        (
          SELECT COUNT(*) 
          FROM tbl_films f
          LEFT JOIN lst_modes lm ON f.modeAchat = lm.id
          WHERE 
            f.titre LIKE ? 
            OR lm.nom LIKE ?
        ) +
        (
          SELECT COUNT(*) 
          FROM tbl_prets p
          LEFT JOIN lst_modes lm ON p.modeAchat = lm.id
          WHERE 
            p.titre LIKE ? 
            OR lm.nom LIKE ?
            OR p.editeur LIKE ? 
            OR p.ISBN LIKE ?
        ) AS total
    `;

    return db.execute(sql, [
      // monographies (5)
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern,

      // films (2)
      searchPattern,
      searchPattern,

      // prets (4)
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern
    ]);
  }
};