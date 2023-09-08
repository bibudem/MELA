const db = require('../util/database');
let SqlString = require('sqlstring'); //global declare
let datetime = require('node-datetime');

module.exports = class Outils {
  constructor() {
  }


  static allFonds() {
    //afficher la requette
    /*let sql = "SELECT * FROM lst_fonds order by titre "
    console.log('sql: ', SqlString.format(sql));*/
    return db.execute('SELECT * FROM lst_fonds order by titre');
  }

  static async addFond(fond) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //console.log(date);
    //ajouter la date dans le tableau des données
    fond.push(date);
    //afficher la requette
   /*let sql = "INSERT INTO lst_fonds SET titre = ?,description =?,dateA =? "
    console.log('sql: ', SqlString.format(sql,[fond[0],fond[1],fond[2]]));*/
    return db.execute('INSERT INTO lst_fonds SET titre = ?,description =?,dateA =?', [fond[0],fond[1],fond[2]] );

  }

  static async putFond(fond) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //afficher la requette
    /*let sql = "UPDATE lst_fonds SET titre = ?,description =?,dateM =? WHERE idFond  = ?"
    console.log('sql: ', SqlString.format(sql,[fond[1],fond[2],date, fond[0]]));*/

    return db.execute('UPDATE lst_fonds SET titre = ?,description =?,dateM =? WHERE idFond  = ?',
      [fond[1],fond[2],date, fond[0]]);

  }

  static async deleteFond(idFond) {
   /* let sql = "DELETE FROM lst_fonds WHERE idFond  = ?"
    console.log('sql: ', SqlString.format(sql,[idFond]));*/
    return db.execute('DELETE FROM lst_fonds WHERE idFond  = ?', [idFond]);
  }

//recouperer la fiche
  static ficheFond(idFond){
    return db.execute('SELECT * FROM lst_fonds WHERE idFond  = ?', [idFond]);
  }

  static allModes() {
    return db.execute('SELECT * FROM lst_modes  order by nom');
  }

  static async addMode(value) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    value.push(date);
    return db.execute('INSERT INTO lst_modes SET nom = ?,programmes =?,note=?,dateA =?', [value[0],value[1],value[2],value[3]] );

  }

  static async putMode(value) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');

    return db.execute('UPDATE lst_modes SET nom = ?,programmes =?,note=?,dateMf =? WHERE id  = ?',
      [value[1],value[2],value[3],date, value[0]]);
  }

  static async deleteMode(id) {
    return db.execute('DELETE FROM lst_modes WHERE id  = ?', [id]);
  }

//recouperer la fiche
  static ficheMode(id){
    return db.execute('SELECT * FROM lst_modes WHERE id  = ?', [id]);
  }

};

