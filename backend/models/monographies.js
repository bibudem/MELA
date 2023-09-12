const db = require('../util/database');
let SqlString = require('sqlstring'); //global declare
let datetime = require('node-datetime');

module.exports = class Monographies {



  static fetchAll() {
    return db.execute('SELECT idRevue as id,titre,forme,(SELECT nom from lst_modes where id=modeAchat) as modeAchatNom,fournisseur,editeur,typeAcquisition,dateA AS dateAj,dateM AS dateMod, ISBN,EISBN,NULL AS kanopyID FROM tbl_monographies UNION SELECT idFilm AS id,titre,forme,(SELECT nom from lst_modes where id=modeAchat) as modeAchatNom,NULL AS fournisseur,NULL AS editeur,NULL AS typeAcquisition, dateA AS dateAj,dateM AS dateMod,Null AS ISBN,Null AS EISBN,kanopyID FROM tbl_films UNION SELECT  idPret AS id,titre,forme, (SELECT nom from lst_modes where id=modeAchat) as modeAchatNom,NULL AS fournisseur,editeur,NULL AS typeAcquisition, dateA AS dateAj,dateM AS dateMod,ISBN,Null AS EISBN,null AS kanopyID FROM tbl_prets AS communes LEFT JOIN (SELECT id,nom,programmes FROM lst_modes) AS F on communes.modeAchat=F.id order by titre');
  }

};

