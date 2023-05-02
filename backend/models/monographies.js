const db = require('../util/database');
let SqlString = require('sqlstring'); //global declare
let datetime = require('node-datetime');

module.exports = class Monographies {



  static fetchAll() {
    return db.execute('Select * from view_monographies_list  LEFT JOIN tbl_fournisseurs on view_monographies_list.fournisseur=tbl_fournisseurs.idFournisseur order by titre');
  }

  static fetchAllFournisseurs() {
    return db.execute('SELECT * FROM  tbl_fournisseurs  order by nom');
  }


};

