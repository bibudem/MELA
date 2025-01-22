const db = require('../util/database');
let SqlString = require('sqlstring'); //global declare
let datetime = require('node-datetime');

module.exports = class Log {
  constructor() {
  }


  static allLog() {
    return db.execute('SELECT * FROM lst_logs order by dateA DESC');
  }

  static async addLog(log) {
    //creation de la date
    let dt = datetime.create();
    let date = dt.format('Y-m-d H:M:S');
    //ajouter la date dans le tableau des données
    log.push(date);
    //afficher la requette
    //console.log(log);
    //let sql = "INSERT INTO lst_logs SET type = ?,ligne =?,titre =?,ISBN =?,EISBN =?,contenu =?,dateA =? "
     //console.log('sql: ', SqlString.format(sql,[log[0],log[1],log[2],log[3],log[4],log[5],log[6]]));
    return db.execute('INSERT INTO lst_logs SET type = ?,ligne =?,titre =?,ISBN =?,EISBN =?,contenu =?,dateA =?', [log[0],log[1],log[2],log[3],log[4],log[5],log[6]] );

  }


  static async deleteFond(idLog) {
    /* let sql = "DELETE FROM lst_logs WHERE idLog  = ?"
     console.log('sql: ', SqlString.format(sql,[idFond]));*/
    return db.execute('DELETE FROM lst_logs WHERE idLog  = ?', [idLog]);
  }

};

