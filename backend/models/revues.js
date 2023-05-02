const db = require('../util/database');
let SqlString = require('sqlstring'); //global declare
let datetime = require('node-datetime');

module.exports = class Revues {

static post(value) {
  //creation de la date
  let dt = datetime.create();
  let date = dt.format('Y-m-d H:M:S');
  //console.log(value);
  //ajouter la date dans le tableau des données
  value.push('monographie');
  value.push(date);
  //console.log(value);
  /*let sql = "INSERT INTO tbl_revues SET idRevue=?,ISBN= ?,EISBN= ?,titre =?,fournisseur=?,publicationEnPapier = ?,publicationEnLigne = ?,type = ?,categorie = ?,programme =?,secteur= ?,fond=?,noteFond = ?,prix = ?,bibliotheque =?,periodeBudgetaire = ?,selectionDate = ?,auteur = ?,editeur = ?,edition = ?,sujet = ?,DOI = ?,nbrUsagers = ?,nbrExemplaire = ?,forme=?,dateA =? "
  console.log('sql: ', SqlString.format(sql,value));*/
  return db.execute('INSERT INTO tbl_revues SET idRevue=?,ISBN= ?,EISBN= ?,titre =?,fournisseur=?,publicationEnPapier = ?,publicationEnLigne = ?,type = ?,categorie = ?,programme =?,secteur= ?,fond=?,noteFond = ?,prix = ?,bibliotheque =?,periodeBudgetaire = ?,selectionDate = ?,auteur = ?,editeur = ?,edition = ?,sujet = ?,DOI = ?,nbrUsagers = ?,nbrExemplaire = ?,forme=?,dateA =? ', value );
}

static update(revue) {
   //creation de la date
  let dt = datetime.create();
  let date = dt.format('Y-m-d H:M:S');
  console.log(revue);
  //afficher la requette
  let sql = "UPDATE tbl_revues SET ISBN= ?,EISBN= ?,titre =?,fournisseur=?,publicationEnPapier = ?,publicationEnLigne = ?,type = ?,categorie = ?,programme =?,secteur= ?,fond=?,noteFond = ?,prix = ?,bibliotheque =?,periodeBudgetaire = ?,selectionDate = ?,auteur = ?,editeur = ?,edition = ?,sujet = ?,DOI = ?,nbrUsagers = ?,nbrExemplaire = ?,dateM =? WHERE idRevue  = ?"
  console.log('sql: ', SqlString.format(sql,[revue[1],revue[2],revue[3],revue[4],revue[6],revue[7],revue[8],revue[9],revue[10],revue[11],revue[12],revue[13],revue[14],revue[15],revue[16],revue[17],revue[18],revue[19],revue[20],revue[21],revue[22],revue[23],revue[24],date,revue[0]]));

  return db.execute('UPDATE tbl_revues SET ISBN= ?,EISBN= ?,titre =?,fournisseur=?,publicationEnPapier = ?,publicationEnLigne = ?,type = ?,categorie = ?,programme =?,secteur= ?,fond=?,noteFond = ?,prix = ?,bibliotheque =?,periodeBudgetaire = ?,selectionDate = ?,auteur = ?,editeur = ?,edition = ?,sujet = ?,DOI = ?,nbrUsagers = ?,nbrExemplaire = ?,dateM =? WHERE idRevue  = ?',
                   [revue[1],revue[2],revue[3],revue[4],revue[6],revue[7],revue[8],revue[9],revue[10],revue[11],revue[12],revue[13],revue[14],revue[15],revue[16],revue[17],revue[18],revue[19],revue[20],revue[21],revue[22],revue[23],revue[24],date,revue[0]]);

}

static delete(idRevue) {
  return db.execute('DELETE FROM tbl_revues WHERE idRevue  = ?', [idRevue]);
}
//recouperer la fiche
static consulter(idRevue){
  return db.execute('SELECT * FROM tbl_revues WHERE idRevue  = ?', [idRevue]);
}

};

