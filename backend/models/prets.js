const db = require('../util/database');
let SqlString = require('sqlstring'); //global declare
let datetime = require('node-datetime');

module.exports = class Revues {

  static post(value) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //ajouter la forme
    value.push('pret');
    value.push(date);
    return db.execute('INSERT INTO  tbl_prets  SET idPret=?,modeAchat=?,titre= ?,auteur =?,editeur=?,ISBN = ?,format = ?,prix = ?,nombrePretAutorises= ?,nombrePretSimulAutorises=?,dateAcquisition= ?,dateExpiration  = ?,dateEpuisement = ?,exemplairesActifs = ?,statut = ?,note =?,forme =?,dateA =?', value );
  }

  static update(value) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //afficher la requette

    return db.execute('UPDATE tbl_prets SET modeAchat=?,titre= ?,auteur =?,editeur=?,ISBN = ?,format = ?,prix = ?,nombrePretAutorises= ?,nombrePretSimulAutorises=?,dateAcquisition= ?,dateExpiration  = ?,dateEpuisement = ?,exemplairesActifs = ?,statut = ?,note =?,dateM =? WHERE idPret  = ?',
      [value[1],value[2],value[3],value[4],value[5],value[6],value[7],value[8],value[9],value[10],value[11],value[12],value[13],value[14],value[15],date,value[0]]);

  }

  static delete(idPret) {
    return db.execute('DELETE FROM  tbl_prets  WHERE idPret  = ?', [idPret]);
  }
//recouperer la fiche
  static consulter(idPret){
    return db.execute('SELECT * FROM  tbl_prets  WHERE idPret  = ?', [idPret]);
  }

};

