const db = require('../util/database');
let SqlString = require('sqlstring'); //global declare
let datetime = require('node-datetime');

module.exports = class Revues {

  static post(value) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //console.log(value);
    //ajouter le fournisseur Prêt Numérique id = 13
    value.push('13');
    //ajouter la forme
    value.push('pret');
    value.push(date);
    //console.log(value);
    let sql = "INSERT INTO  tbl_prets  SET idPret=?,titre= ?,dateAcquisition= ?,auteur =?,editeur=?,format = ?,prix = ?,exemplairesActifs = ?,reservation = ?,prets =?,nombrePretAutorises= ?,nombrePretSimulAutorises=?,dateExpiration  = ?,dateEpuisement = ?,fournisseur=?,forme =?,dateA =? "
    console.log('sql: ', SqlString.format(sql,value));
    return db.execute('INSERT INTO  tbl_prets  SET idPret=?,titre= ?,dateAcquisition= ?,auteur =?,editeur=?,format = ?,prix = ?,exemplairesActifs = ?,reservation = ?,prets =?,nombrePretAutorises= ?,nombrePretSimulAutorises=?,dateExpiration  = ?,dateEpuisement = ?,fournisseur=?,forme =?, dateA =?', value );
  }

  static update(value) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //afficher la requette
    /*let sql = "UPDATE tbl_prets SET titre =?,dateAcquisition =?,auteur  = ?,editeur = ?,fournisseur=?,format =?,prix = ?,exemplairesActifs =?,reservation = ?,prets = ?,nombrePretAutorises =?,nombrePretSimulAutorises = ?,dateExpiration = ?,dateEpuisement  = ?,dateM =? WHERE idPret  = ?"
    console.log('sql: ', SqlString.format(sql,[value[1],value[2],value[3],value[4],value[6],value[7],value[8],value[9],value[10],value[11],value[12],value[13],value[14],value[15],date,value[0]]));*/

    return db.execute('UPDATE tbl_prets SET titre =?,dateAcquisition =?,auteur  = ?,editeur = ?,fournisseur=?,format =?,prix = ?,exemplairesActifs =?,reservation = ?,prets = ?,nombrePretAutorises =?,nombrePretSimulAutorises = ?,dateExpiration = ?,dateEpuisement  = ?,dateM =? WHERE idPret  = ?',
      [value[1],value[2],value[3],value[4],value[6],value[7],value[8],value[9],value[10],value[11],value[12],value[13],value[14],value[15],date,value[0]]);

  }

  static delete(idPret) {
    return db.execute('DELETE FROM  tbl_prets  WHERE idPret  = ?', [idPret]);
  }
//recouperer la fiche
  static consulter(idPret){
    return db.execute('SELECT * FROM  tbl_prets  WHERE idPret  = ?', [idPret]);
  }

};

