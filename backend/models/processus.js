const db = require('../util/database');
let SqlString = require('sqlstring'); //global declare
let datetime = require('node-datetime');
if (typeof localStorage === "undefined" || localStorage === null) {
  let LocalStorage = require('node-localstorage').LocalStorage;
  localStorage = new LocalStorage('./scratch');
}

module.exports = class Processus {

  constructor() {}

  static fetchAll() {
    return db.execute('SELECT * FROM lst_processus  order by id_processus DESC');
  }

  static getAllDetailsProcessus(id) {
    return db.execute('SELECT * FROM lst_processus_details where id_processus = ? order by id_details DESC',[id]);
  }

  static async getAllDetailsProcessusPagines(id, page, limit, recherche, sortBy, sortDir) {
    const offset = (page - 1) * limit;
    const validCols = { 'id_details': 'id_details', 'id': 'id', 'titre': 'titre', 'dateA': 'dateA' };
    const col = validCols[sortBy] || 'id_details';
    const dir = sortDir === 'asc' ? 'ASC' : 'DESC';

    const whereParams = [id];
    let whereClause = 'WHERE id_processus = ?';

    if (recherche) {
      whereClause += ' AND (titre LIKE ? OR CAST(id AS CHAR) LIKE ?)';
      whereParams.push(`%${recherche}%`, `%${recherche}%`);
    }

    const [countRows] = await db.execute(
      `SELECT COUNT(*) AS total FROM lst_processus_details ${whereClause}`,
      whereParams
    );

    const [dataRows] = await db.execute(
      `SELECT * FROM lst_processus_details ${whereClause} ORDER BY ${col} ${dir} LIMIT ? OFFSET ?`,
      [...whereParams, limit, offset]
    );

    return { data: dataRows, totalItems: countRows[0].total };
  }

  static getLastIdProcessus() {
    return db.execute("SELECT MAX(id_processus) AS max FROM lst_processus  ");
  }


  static normalizeValues(values, fieldNames) {
    if (Array.isArray(values)) {
      return values;
    }

    const record = values || {};
    return fieldNames.map((field) => {
      const value = record[field];
      return value === undefined || value === null ? '-' : value;
    });
  }

//procedure pour la mise a jour manuellement des monographies
  static async postMonographies(values) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //ajouter la date dans le tableau des données
    const normalizedValues = this.normalizeValues(values, ['modeAchat','titre','ISBN','EISBN','auteur','editeur','edition','fournisseur','sujet','plateforme','publicationEnLigne','nbrExemplaire','nbrUsagers','DOI','type','responsabilite','typeAcquisition','prix','periodeBudgetaire','dateAcquisition','bibliotheque','fond','PO','note']);
    const tabValue = [];
    let condSql = '';
    if(normalizedValues[1]=='-' && normalizedValues[2]=='-'){
      return [];
    }
    tabValue['titre'] = normalizedValues[1];
    tabValue['ISBN'] = normalizedValues[2];
    tabValue['EISBN'] = normalizedValues[3];

    if(normalizedValues[0]!='-'){
      let modeAchat = await this.selectIdModeAchat(normalizedValues[0]);
      condSql += ', modeAchat = ?';
      tabValue.push(modeAchat);
    }
    if(normalizedValues[1]!='-'){
      condSql += ', titre = ?';
      tabValue.push(normalizedValues[1]);
    }
    if(normalizedValues[2]!='-'){
      condSql += ', ISBN = ?';
      tabValue.push(normalizedValues[2]);
    }
    if(normalizedValues[3]!='-'){
      condSql += ', EISBN = ?';
      tabValue.push(normalizedValues[3]);
    }
    // verifier les champs sur lequels on doit faire la mise a jour
    if(normalizedValues[4]!='-'){
      condSql += ', auteur = ?';
      tabValue.push(normalizedValues[4]);
    }
    if(normalizedValues[5]!='-'){
      condSql += ', editeur = ?';
      tabValue.push(normalizedValues[5]);
    }
    if(normalizedValues[6]!='-'){
      condSql += ', edition = ?';
      tabValue.push(normalizedValues[6]);
    }
    if(normalizedValues[7]!='-'){
      condSql += ', fournisseur = ?';
      tabValue.push(normalizedValues[7]);
    }
    if(normalizedValues[8]!='-'){
      condSql += ', sujet = ?';
      tabValue.push(normalizedValues[8]);
    }
    if(normalizedValues[9]!='-'){
      condSql += ', plateforme = ?';
      tabValue.push(normalizedValues[9]);
    }
    if(normalizedValues[10]!='-'){
      condSql += ', publicationEnLigne = ?';
      tabValue.push(normalizedValues[10]);
    }
    if(normalizedValues[11]!='-'){
      condSql += ', nbrExemplaire = ?';
      tabValue.push(normalizedValues[11]);
    }
    //Chercher l'id de la plateforme
    if(normalizedValues[12]!='-'){
      condSql += ', nbrUsagers = ?';
      tabValue.push(normalizedValues[12]);
    }
    //Chercher les id des autres plateforme
    if(normalizedValues[13]!='-'){
      condSql += ', DOI = ?';
      tabValue.push(normalizedValues[13]);
    }
    if(normalizedValues[14]!='-'){
      condSql += ', type = ?';
      tabValue.push(normalizedValues[14]);
    }
    if(normalizedValues[15]!='-'){
      condSql += ', responsabilite = ?';
      tabValue.push(normalizedValues[15]);
    }
    if(normalizedValues[16]!='-'){
      condSql += ', typeAcquisition = ?';
      tabValue.push(normalizedValues[16]);
    }
    if(normalizedValues[17]!='-'){
      condSql += ', prix = ?';
      tabValue.push(normalizedValues[17]);
    }
    if(normalizedValues[18]!='-'){
      condSql += ', periodeBudgetaire = ?';
      tabValue.push(normalizedValues[18]);
    }
    if(normalizedValues[19]!='-'){
      condSql += ', dateAcquisition = ?';
      tabValue.push(normalizedValues[19]);
    }
    if(normalizedValues[20]!='-'){
      condSql += ', bibliotheque = ?';
      tabValue.push(normalizedValues[20]);
    }
    if(normalizedValues[21]!='-'){
      condSql += ', fond = ?';
      tabValue.push(normalizedValues[21]);
    }
    if(normalizedValues[22]!='-'){
      condSql += ', PO = ?';
      tabValue.push(normalizedValues[22]);
    }
    if(normalizedValues[23]!='-'){
      condSql += ', note = ?';
      tabValue.push(normalizedValues[23]);
    }

    // si tous les champs sont '-'
    if(condSql==''){
      return []
    }
    // supprimer ',' du debut de la condition
    condSql = condSql.slice(1);
    tabValue.push(date);

    try {
      tabValue['id']=await this.matchIdRevue(tabValue['ISBN'],tabValue['EISBN'],'',tabValue['titre'],'monographie',normalizedValues[13]);
      //si non match ajouter une nouvelle fiche
      if(tabValue['id']=='-1'){
        tabValue.push('monographie');
        /*let sql1= 'INSERT INTO tbl_monographies SET ' + condSql + ',dateA =?,forme=?,idRevue=0';
        console.log('sql1: ', SqlString.format(sql1,tabValue));*/
       const [result] = await db.execute('INSERT INTO tbl_monographies SET ' + condSql + ',dateA =?,forme=?,idRevue=0', tabValue);
        //let lastId= await db.execute('SELECT MAX(idRevue) as max from tbl_monographies');
        //tabValue['id']=lastId[0]['0']['max'];
        tabValue['id'] = result.insertId;
        console.log(tabValue['id']);

      } else {
        tabValue.push(tabValue['id']);
        /*let sql1= 'UPDATE tbl_monographies SET ' + condSql + ' ,dateM =? WHERE idRevue=? ';
        console.log('sql1: ', SqlString.format(sql1,tabValue));*/
        await  db.execute('UPDATE tbl_monographies SET ' + condSql + ' ,dateM =? WHERE idRevue=? ', tabValue );
      }
      //Ajout details processus
      await this.ajoutProcessusDetails(tabValue['id'], tabValue['titre'],'monographie');
    } catch (error) {
      console.error("Erreur dans postMonographies :", error.message);
      await this.insertLog(error.message, "processusMonographies");
      throw error;
      return;
    }
  }

//procedure pour la mise a jour manuellement des films
  static async postFilms(values) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //ajouter la date dans le tableau des données
    const normalizedValues = this.normalizeValues(values, ['modeAchat','titre','kanopyID','realisateur','production','annee','debutLicence','finLicence','statut','note']);
    const tabValue = [];
    let condSql = '';
    if(normalizedValues[0]=='-' && normalizedValues[1]=='-' ){
      return [];
    }
    tabValue['modeAchat'] = normalizedValues[0];
    tabValue['titre'] = normalizedValues[1];
    tabValue['kanopyID'] = normalizedValues[2];

    if(normalizedValues[0]!='-'){
      let modeAchat = await this.selectIdModeAchat(normalizedValues[0]);
      condSql += ', modeAchat = ?';
      tabValue.push(modeAchat);
    }

    if(normalizedValues[1]!='-'){
      condSql += ', titre = ?';
      tabValue.push(normalizedValues[1]);
    }

    if(normalizedValues[2]!='-'){
      condSql += ', kanopyID = ?';
      tabValue.push(normalizedValues[2]);
    }

    if(normalizedValues[3]!='-'){
      condSql += ', realisateur = ?';
      tabValue.push(normalizedValues[3]);
    }
    if(normalizedValues[4]!='-'){
      condSql += ', production = ?';
      tabValue.push(normalizedValues[4]);
    }
    if(normalizedValues[5]!='-'){
      condSql += ', annee = ?';
      tabValue.push(normalizedValues[5]);
    }
    if(normalizedValues[6]!='-'){
      condSql += ', debutLicence = ?';
      tabValue.push(normalizedValues[6]);
    }
    if(normalizedValues[7]!='-'){
      condSql += ', finLicence = ?';
      tabValue.push(normalizedValues[7]);
    }
    if(normalizedValues[8]!='-'){
      condSql += ', statut = ?';
      tabValue.push(normalizedValues[8]);
    }
    if(normalizedValues[9]!='-'){
      condSql += ', note = ?';
      tabValue.push(normalizedValues[9]);
    }
    // si tous les champs sont '-'
    if(condSql==''){
      return []
    }
    // supprimer ',' du debut de la condition
    condSql = condSql.slice(1);
    tabValue.push(date);

    try {
      tabValue['id']=await this.matchIdRevue('','',tabValue['kanopyID'],tabValue['titre'],'film');
      //si non match ajouter une nouvelle fiche
      if(tabValue['id']=='-1'){
        tabValue.push('film');
        const [result] = await db.execute('INSERT INTO  tbl_films  SET ' + condSql + ',dateA =?,forme=?,idFilm=0', tabValue);
        //let lastId= await db.execute('SELECT MAX(idFilm) as max from tbl_films');
        //tabValue['id']=lastId[0]['0']['max'];
        tabValue['id'] = result.insertId;
        console.log(tabValue['id']);


      } else {
        tabValue.push(tabValue['id']);
        await  db.execute('UPDATE  tbl_films  SET ' + condSql + ' ,dateM =? WHERE idFilm=? ', tabValue );
      }
      /** Ajout details processus*/
      await this.ajoutProcessusDetails(tabValue['id'], tabValue['titre'], 'film');
    } catch (error) {
      console.error("Erreur dans postFilm :", error.message);
      await this.insertLog(error.message, "postFilm");
      throw error; // Réémettre l'erreur si nécessaire
      return;
    }

  }

  //procedure pour la mise a jour manuellement des films
  static async postPrets(values) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //ajouter la date dans le tableau des données
    const normalizedValues = this.normalizeValues(values, ['modeAchat','titre','auteur','editeur','ISBN','format','prix','nombrePretAutorises','nombrePretSimulAutorises','dateAcquisition','dateExpiration','dateEpuisement','exemplairesActifs','statut','note']);
    const tabValue = [];
    let condSql = '';
    if(normalizedValues[0]=='-' && normalizedValues[1]=='-'){
      return [];
    }
    tabValue['titre'] = normalizedValues[1];
    tabValue['ISBN'] = normalizedValues[4];

    if(normalizedValues[0]!='-'){
      let modeAchat = await this.selectIdModeAchat(normalizedValues[0]);
      condSql += ', modeAchat = ?';
      tabValue.push(modeAchat);
    }
    // verifier les champs sur lequels on doit faire la mise a jour
    if(normalizedValues[1]!='-'){
      condSql += ', titre = ?';
      tabValue.push(normalizedValues[1]);
    }
    if(normalizedValues[2]!='-'){
      condSql += ', auteur = ?';
      tabValue.push(normalizedValues[2]);
    }
    if(normalizedValues[3]!='-'){
      condSql += ', editeur = ?';
      tabValue.push(normalizedValues[3]);
    }
    if(normalizedValues[4]!='-'){
      condSql += ', ISBN = ?';
      tabValue.push(normalizedValues[4]);
    }
    if(normalizedValues[5]!='-'){
      condSql += ', format = ?';
      tabValue.push(normalizedValues[5]);
    }
    if(normalizedValues[6]!='-'){
      condSql += ', prix = ?';
      tabValue.push(normalizedValues[6]);
    }
    if(normalizedValues[7]!='-'){
      condSql += ', nombrePretAutorises = ?';
      tabValue.push(normalizedValues[7]);
    }

    if(normalizedValues[8]!='-'){
      condSql += ', nombrePretSimulAutorises = ?';
      tabValue.push(normalizedValues[8]);
    }

    if(normalizedValues[9]!='-'){
      condSql += ', dateAcquisition = ?';
      tabValue.push(normalizedValues[9]);
    }

    if(normalizedValues[10]!='-'){
      condSql += ', dateExpiration = ?';
      tabValue.push(normalizedValues[10]);
    }

    if(normalizedValues[11]!='-'){
      condSql += ', dateEpuisement = ?';
      tabValue.push(normalizedValues[11]);
    }

    if(normalizedValues[12]!='-'){
      condSql += ', exemplairesActifs = ?';
      tabValue.push(normalizedValues[12]);
    }

    if(normalizedValues[13]!='-'){
      condSql += ', statut = ?';
      tabValue.push(normalizedValues[13]);
    }

    if(normalizedValues[14]!='-'){
      condSql += ', note = ?';
      tabValue.push(normalizedValues[14]);
    }
    // si tous les champs sont '-'
    if(condSql==''){
      return []
    }
    // supprimer ',' du debut de la condition
    condSql = condSql.slice(1);
    tabValue.push(date);

    try {
      tabValue['id']=await this.matchIdRevue(tabValue['ISBN'],'','',tabValue['titre'],'pret');
      //si non match ajouter une nouvelle fiche
      if(tabValue['id']=='-1'){
        tabValue.push('pret');
        const [result] = await db.execute('INSERT INTO  tbl_prets  SET ' + condSql + ',dateA =?,forme=?,idPret=0', tabValue);
        //let lastId= await db.execute('SELECT MAX(idPret) as max from tbl_prets');
        //tabValue['id']=lastId[0]['0']['max'];
        tabValue['id'] = result.insertId;

      } else {
        tabValue.push(tabValue['id']);
        await  db.execute('UPDATE  tbl_prets  SET ' + condSql + ' ,dateM =? WHERE idPret=? ', tabValue );
      }
      /** Ajout details processus*/
      await this.ajoutProcessusDetails(tabValue['id'], tabValue['titre'], 'pret');
    } catch (error) {
      console.error("Erreur dans postPret :", error.message);
      await this.insertLog(error.message, "postPret");
      throw error; // Réémettre l'erreur si nécessaire
      return;
    }

  }


  static delete(id) {
    return db.execute('DELETE FROM lst_processus WHERE id_processus  = ?', [id]);
  }

  static deleteProcessusDetails(id) {

    return db.execute('DELETE FROM lst_processus_details WHERE id_details  = ?', [id]);
  }


  static async ajoutProcessus(values) {
    let dt = datetime.create();
    let date = dt.format('d/m/Y H:M:S');
    let statut = 'Terminé';
    values.push(date);
    const [result] = await db.execute('INSERT INTO lst_processus SET titre =?,type =?,statut =?,admin =?,note =?,h_debut =?, name =?,h_fin =? ', [values[0],values[1],statut,values[2],values[3],values[4],values[5],date] );
    return result.insertId;
  }


static async ajoutProcessusDetails(id, titre, forme) {
    try {
      const date = new Date();
      const values = [id, titre, forme];

      const [lastId] = await db.execute('SELECT MAX(id_processus) as id_processus FROM lst_processus');
      const idPr = lastId[0]['id_processus'] + 1;
      values.push(idPr);
      values.push(date);

      return await db.execute(
        'INSERT INTO lst_processus_details (id, titre, forme, id_processus, dateA) VALUES (?, ?, ?, ?, ?)',
        values
      );
    } catch (error) {
      console.error("Erreur dans ajoutProcessusDetails:", error);
      throw new Error("Erreur lors de l'ajout des détails du processus");
    }
  }



  static async matchIdRevue(isbn, eisbn, kanopyID, titre, forme, doi = '-') {
    let valIdMatch = [];
    let sqlMatch = '';
    let table = '';
    let id = -1;
    let formeId='';

    // Déterminer la table et le SQL en fonction de la forme
    switch (forme) {
      case 'monographie':
        table = 'tbl_monographies';
        if (isbn === '-' && eisbn !== '-') {
          sqlMatch = 'EISBN = ?';
          valIdMatch.push(eisbn);
        } else if (isbn !== '-' && eisbn === '-') {
          sqlMatch = 'ISBN = ?';
          valIdMatch.push(isbn);
        } else if (isbn !== '-' && eisbn !== '-') {
          sqlMatch = '(ISBN = ? AND EISBN = ?) OR (ISBN = ? AND EISBN = ?)';
          valIdMatch.push(isbn, eisbn, eisbn, isbn);
        }
        break;

      case 'film':
        table = 'tbl_films';
        if (kanopyID !== '-') {
          sqlMatch = 'kanopyID = ?';
          valIdMatch.push(kanopyID);
        } else if (titre !== '-') {
          sqlMatch = 'titre LIKE ?';
          valIdMatch.push(`%${titre}%`);
        }
        break;

      case 'pret':
        table = 'tbl_prets';
        if (isbn !== '-') {
          sqlMatch = 'ISBN = ?';
          valIdMatch.push(isbn);
        } else if (titre !== '-') {
          sqlMatch = 'titre LIKE ?';
          valIdMatch.push(`%${titre}%`);
        }
        break;
    }
    formeId = forme.charAt(0).toUpperCase() + forme.slice(1);
    if(formeId==='Monographie'){
      formeId='Revue';
    }
    // Exécution de la requête si la table et sqlMatch sont définis
    if (table && sqlMatch) {
      const colsSQL = forme === 'monographie' ? `id${formeId} as id, titre, DOI` : `id${formeId} as id, titre`;
      const idSQL = await db.execute(`SELECT ${colsSQL} FROM ${table} WHERE ${sqlMatch} LIMIT 1`, valIdMatch);
      if (idSQL && idSQL[0].length > 0) {
        const candidat = idSQL[0][0];
        // Si l'ISBN/EISBN correspondent mais que le DOI diffère, il s'agit d'une notice
        // distincte (ex. deux numéros d'une revue partageant le même ISBN/EISBN) : ne pas
        // fusionner, pour éviter d'écraser la fiche existante lors du prochain INSERT/UPDATE.
        const doiDiffere = forme === 'monographie'
          && doi !== '-' && candidat.DOI && candidat.DOI !== '-' && candidat.DOI !== doi;
        if (!doiDiffere) {
          id = candidat.id;
        }
      }
    }

    return id;
  }


  static async selectIdModeAchat(titre) {
    const sql = 'SELECT id FROM lst_modes WHERE nom = ?';
    const [rows] = await db.execute(sql, [titre]);

    if (rows.length > 0) {
      return rows[0].id;
    } else {
      return null; // ou une valeur par défaut en cas d'absence
    }
  }

  static async insertLog(errorMessage, processName) {
    try {
      let dt = datetime.create();
      let date = dt.format('Y-m-d H:M:S');

      // Préparer les données pour l'insertion
      const logData = [processName, errorMessage, date];

      // Insérer dans la table logs
      await db.execute(
        'INSERT INTO lst_logs (type, contenu, dateA) VALUES (?, ?, ?)',
        logData
      );

      // Lancer une exception pour signaler l'erreur
      throw new Error(`Processus arrêté : ${processName} a rencontré une erreur. Voir les logs pour plus de détails.`);
    } catch (error) {
      console.error("Erreur lors de l'insertion dans la table logs:", error.message);
      // Relancer l'erreur si l'insertion dans les logs échoue également
      throw error;
    }
  }

};
