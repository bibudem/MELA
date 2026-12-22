"use strict";

const AzureOAuth2Strategy  = require("passport-azure-oauth2");
const jwt                   = require("jwt-simple");
const localAuth             = require("./localAuth");

function AzureOAuthStrategy() {
  this.passport = require("passport");



  // En développement local (AUTH_MODE=local), Azure AD n'est pas configuré :
  // la connexion est simulée par auth/localAuth.js.
  if (!localAuth.isLocalAuth()) {
  const config = require("../config/config");
  this.passport.use("provider", new AzureOAuth2Strategy({
      clientID: config.clientID,
      clientSecret: config.clientSecret,
      callbackURL: config.redirectURI,
      scope:'openid%20profile%20email',
      response_type:'code',
      origin: "Application",
      state:false
    },


    function (accessToken, refreshtoken, params, profile, done) {
      //console.log(params);
      let user = jwt.decode(params.id_token, "name", true);

      //console.log(params)
      //console.log(jwtClaims)
      done(null, user);
    }));
  }


  this.passport.serializeUser(function(user, done) {
    //console.log("profile 1: ", user);
    done(null, user);
  })

  this.passport.deserializeUser(function(user, done) {
    //console.log("profile : ", user);
    done(null, user);
  });
}

module.exports = new AzureOAuthStrategy();
