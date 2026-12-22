// Modèle de configuration : copier en config.js et renseigner les valeurs.
module.exports = {
  // Authentification Azure AD (inscription d'application)
  clientID: 'VOTRE_CLIENT_ID',
  clientSecret: 'VOTRE_CLIENT_SECRET',
  redirectURI: 'https://votre-domaine.example.com/api/auth/callback.js',
  logoutUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/logout',

  // Proxy réseau sortant (laisser vide si aucun proxy)
  proxy: 'http://proxy.example.com:80',
  proxyPort: 80,

  // Ports
  clientPort: 4202,
  serverPort: 9211,
  fusionAuthPort: 9211,

  // Locataire Azure AD (common = multi-locataire)
  identityMetadata: 'https://login.microsoftonline.com/common/.well-known/openid-configuration',

  validateIssuer: false,

  // Secret de signature JWT : chaîne longue et aléatoire
  jwtSecret: 'VOTRE_SECRET_JWT'
};
