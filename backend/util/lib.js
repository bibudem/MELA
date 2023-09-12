const auth = require("../auth/auth");
const datetime = require("node-datetime");
module.exports = class Lib {
  constructor() {

  }

  //creation de la date actuelle avec le format souhaiter
  static dateNow(format){
    let dt = datetime.create();
    let date = dt.format(format);
    return date
  }

  //creation d'un token d'utilisateur
  static sessionToken(req){
    let projet='mela'
    let ipLocal = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    let ip = require("ip");
    //console.log ( ip.address() );
    //console.log ( ipLocal );
    let dateSession =this.dateNow('d.m.Y');
    let token=ipLocal+'.'+dateSession+'.'+ip.address()+'.'+projet;

    return token
  }

  static userConnect(req){

    if(!auth.passport.session.userConnect){
      return []
    }

    if(!auth.passport.session.userConnect[this.sessionToken(req)]){
      return []
    }
    //console.log('Lib user connect: ');
    //console.log(JSON.parse(auth.passport.session.userConnect[this.sessionToken(req)]));

    return JSON.parse(auth.passport.session.userConnect[this.sessionToken(req)])

  }

};
