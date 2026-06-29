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


//procedure pour la mise a jour manuellement des monographies
  static async postMonographies(values) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //ajouter la date dans le tableau des données
    //console.log(values);
    const tabValue = [];
    let condSql = '';
    if(values[1]=='-' && values[2]=='-'){
      return [];
    }
    tabValue['titre'] = values[1];
    tabValue['ISBN'] = values[2];
    tabValue['EISBN'] = values[3];

    if(values[0]!='-'){
      let modeAchat = await this.selectIdModeAchat(values[0]);
      condSql += ', modeAchat = ?';
      tabValue.push(modeAchat);
    }
    if(values[1]!='-'){
      condSql += ', titre = ?';
      tabValue.push(values[1]);
    }
    if(values[2]!='-'){
      condSql += ', ISBN = ?';
      tabValue.push(values[2]);
    }
    if(values[3]!='-'){
      condSql += ', EISBN = ?';
      tabValue.push(values[3]);
    }
    // verifier les champs sur lequels on doit faire la mise a jour
    if(values[4]!='-'){
      condSql += ', auteur = ?';
      tabValue.push(values[4]);
    }
    if(values[5]!='-'){
      condSql += ', editeur = ?';
      tabValue.push(values[5]);
    }
    if(values[6]!='-'){
      condSql += ', edition = ?';
      tabValue.push(values[6]);
    }
    if(values[7]!='-'){
      condSql += ', fournisseur = ?';
      tabValue.push(values[7]);
    }
    if(values[8]!='-'){
      condSql += ', sujet = ?';
      tabValue.push(values[8]);
    }
    if(values[9]!='-'){
      condSql += ', plateforme = ?';
      tabValue.push(values[9]);
    }
    if(values[10]!='-'){
      condSql += ', publicationEnLigne = ?';
      tabValue.push(values[10]);
    }
    if(values[11]!='-'){
      condSql += ', nbrExemplaire = ?';
      tabValue.push(values[11]);
    }
    //Chercher l'id de la plateforme
    if(values[12]!='-'){
      condSql += ', nbrUsagers = ?';
      tabValue.push(values[12]);
    }
    //Chercher les id des autres plateforme
    if(values[13]!='-'){
      condSql += ', DOI = ?';
      tabValue.push(values[13]);
    }
    if(values[14]!='-'){
      condSql += ', type = ?';
      tabValue.push(values[14]);
    }
    if(values[15]!='-'){
      condSql += ', responsabilite = ?';
      tabValue.push(values[15]);
    }
    if(values[16]!='-'){
      condSql += ', typeAcquisition = ?';
      tabValue.push(values[16]);
    }
    if(values[17]!='-'){
      condSql += ', prix = ?';
      tabValue.push(values[17]);
    }
    if(values[18]!='-'){
      condSql += ', periodeBudgetaire = ?';
      tabValue.push(values[18]);
    }
    if(values[19]!='-'){
      condSql += ', dateAcquisition = ?';
      tabValue.push(values[19]);
    }
    if(values[20]!='-'){
      condSql += ', bibliotheque = ?';
      tabValue.push(values[20]);
    }
    if(values[21]!='-'){
      condSql += ', fond = ?';
      tabValue.push(values[21]);
    }
    if(values[22]!='-'){
      condSql += ', PO = ?';
      tabValue.push(values[22]);
    }
    if(values[23]!='-'){
      condSql += ', note = ?';
      tabValue.push(values[23]);
    }

    // si tous les champs sont '-'
    if(condSql==''){
      return []
    }
    // supprimer ',' du debut de la condition
    condSql = condSql.slice(1);
    tabValue.push(date);

    try {
      tabValue['id']=await this.matchIdRevue(tabValue['ISBN'],tabValue['EISBN'],'',tabValue['titre'],'monographie');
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
    //console.log(values);
    const tabValue = [];
    let condSql = '';
    if(values[0]=='-' && values[1]=='-' ){
      return [];
    }
    tabValue['modeAchat'] = values[0];
    tabValue['titre'] = values[1];
    tabValue['kanopyID'] = values[2];

    if(values[0]!='-'){
      let modeAchat = await this.selectIdModeAchat(values[0]);
      condSql += ', modeAchat = ?';
      tabValue.push(modeAchat);
    }

    if(values[1]!='-'){
      condSql += ', titre = ?';
      tabValue.push(values[1]);
    }

    if(values[2]!='-'){
      condSql += ', kanopyID = ?';
      tabValue.push(values[2]);
    }

    if(values[3]!='-'){
      condSql += ', realisateur = ?';
      tabValue.push(values[3]);
    }
    if(values[4]!='-'){
      condSql += ', production = ?';
      tabValue.push(values[4]);
    }
    if(values[5]!='-'){
      condSql += ', annee = ?';
      tabValue.push(values[5]);
    }
    if(values[6]!='-'){
      condSql += ', debutLicence = ?';
      tabValue.push(values[6]);
    }
    if(values[7]!='-'){
      condSql += ', finLicence = ?';
      tabValue.push(values[7]);
    }
    if(values[8]!='-'){
      condSql += ', statut = ?';
      tabValue.push(values[8]);
    }
    if(values[9]!='-'){
      condSql += ', note = ?';
      tabValue.push(values[9]);
    }
    // si tous les champs sont '-'
    if(condSql==''){
      return []
    }
    // supprimer ',' du debut de la condition
    condSql = condSql.slice(1);
    tabValue.push(date);

    try {
      tabValue['id']=await this.matchIdRevue('','',tabValue['kanopyID'],'','film');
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
      await this.ajoutProcessusDetails(tabValue['id'],values[1],'film');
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
    //console.log(values);
    const tabValue = [];
    let condSql = '';
    if(values[0]=='-'){
      return [];
    }
    tabValue['titre'] = values[1];

    if(values[0]!='-'){
      let modeAchat = await this.selectIdModeAchat(values[0]);
      condSql += ', modeAchat = ?';
      tabValue.push(modeAchat);
    }
    // verifier les champs sur lequels on doit faire la mise a jour
    if(values[1]!='-'){
      condSql += ', titre = ?';
      tabValue.push(values[1]);
    }
    if(values[2]!='-'){
      condSql += ', auteur = ?';
      tabValue.push(values[2]);
    }
    if(values[3]!='-'){
      condSql += ', editeur = ?';
      tabValue.push(values[3]);
    }
    if(values[4]!='-'){
      condSql += ', ISBN = ?';
      tabValue.push(values[4]);
    }
    if(values[5]!='-'){
      condSql += ', format = ?';
      tabValue.push(values[5]);
    }
    if(values[6]!='-'){
      condSql += ', prix = ?';
      tabValue.push(values[6]);
    }
    if(values[7]!='-'){
      condSql += ', nombrePretAutorises = ?';
      tabValue.push(values[7]);
    }

    if(values[8]!='-'){
      condSql += ', nombrePretSimulAutorises = ?';
      tabValue.push(values[8]);
    }

    if(values[9]!='-'){
      condSql += ', dateAcquisition = ?';
      tabValue.push(values[9]);
    }

    if(values[10]!='-'){
      condSql += ', dateExpiration = ?';
      tabValue.push(values[10]);
    }

    if(values[11]!='-'){
      condSql += ', dateEpuisement = ?';
      tabValue.push(values[11]);
    }

    if(values[12]!='-'){
      condSql += ', exemplairesActifs = ?';
      tabValue.push(values[12]);
    }

    if(values[13]!='-'){
      condSql += ', statut = ?';
      tabValue.push(values[13]);
    }

    if(values[14]!='-'){
      condSql += ', note = ?';
      tabValue.push(values[14]);
    }
    // si tous les champs sont '-'
    if(condSql==''){
      return []
    }
    // supprimer ',' du debut de la condition
    condSql = condSql.slice(1);
    tabValue.push(date);

    try {
      tabValue['id']=await this.matchIdRevue('','','',tabValue['titre'],'pret');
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
      await this.ajoutProcessusDetails(tabValue['id'],values[1],'pret');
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



  static async matchIdRevue(isbn, eisbn, kanopyID, titre, forme) {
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
        }
        break;

      case 'pret':
        table = 'tbl_prets';
        if (titre !== '-') {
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
      const idSQL = await db.execute(`SELECT id${formeId} as id, titre FROM ${table} WHERE ${sqlMatch} LIMIT 1`, valIdMatch);
      if (idSQL && idSQL[0].length > 0) {
        id = idSQL[0][0].id;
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
