const db = require('../util/database');
let SqlString = require('sqlstring'); //global declare
let datetime = require('node-datetime');

module.exports = class Films {

  static post(film) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    console.log(film);
    //ajouter la date dans le tableau des données
    film.push('film');
    film.push(date);
    /*let sql = "INSERT INTO tbl_films SET idFilm = ?,titre = ?,fournisseur  = ?,kanopyID =?,annee= ?,debutLicence = ?,finLicence  =?,realisateur = ?,production =?,sujet = ?,programme  = ?,langue = ?,forme  = ?,dateA =?"
    console.log('sql: ', SqlString.format(sql,film));*/

    return db.execute('INSERT INTO tbl_films SET idFilm = ?,titre = ?,fournisseur  = ?,kanopyID =?,annee= ?,debutLicence = ?,finLicence  =?,realisateur = ?,production =?,sujet = ?,programme  = ?,langue = ?,forme  = ?,dateA =? ', film );
  }

  static update(values) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    console.log(values);
    //afficher la requette
    /*let sql = "UPDATE tbl_films SET kanopyID = ?,titre =?,fournisseur  = ?,programme  = ?,debutLicence = ?,finLicence  =?,annee= ?,realisateur = ?,production =?,sujet = ?,langue = ?,dateM =? WHERE idFilm  = ?"
    console.log('sql: ', SqlString.format(sql,[values[1],values[2],values[3],values[4],values[6],values[7],values[8],values[9],values[10],values[11],date,values[0]]));*/

    return db.execute('UPDATE tbl_films SET kanopyID = ?,titre =?,fournisseur  = ?,programme  = ?,debutLicence = ?,finLicence  =?,annee= ?,realisateur = ?,production =?,sujet = ?,langue = ?,dateM =? WHERE idFilm  = ?',
      [values[1],values[2],values[3],values[4],values[6],values[7],values[8],values[9],values[10],values[11],values[12],date,values[0]]);

  }

  static delete(id) {
    return db.execute('DELETE FROM tbl_films WHERE idFilm  = ?', [id]);
  }
//recouperer la fiche
  static consulter(id){
    return db.execute('SELECT * FROM tbl_films WHERE idFilm  = ?', [id]);
  }

};

