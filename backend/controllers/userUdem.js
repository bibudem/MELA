const UserAuth = require("../auth/callback");

// Handler to fetch user information
exports.getUserUdem = async (req, res, next) => {
  try {
    // Vérifie si la session et le token existent
    if (!req.session || !req.session.token) {
      console.warn("Session ou token manquant");
      return res.redirect('/api/logout');
    }

    const token = req.session.token;

    // Vérifie si req.session.passport existe et contient des données utilisateur
    if (!req.session.passport || !req.session.passport.user) {
      console.warn("Données utilisateur manquantes dans la session");
      return res.redirect('/api/logout');
    }

    const user = req.session.passport.user[token];
    if (!user) {
      console.warn("Utilisateur introuvable pour le token fourni");
      return res.redirect('/api/logout');
    }

    // Récupère les informations utilisateur via UserAuth
    const [ficheUser] = await UserAuth.returnUserUdem(user);

    // Vérifie si l'utilisateur appartient au groupe 'not-user'
    if (ficheUser.groupe === 'not-user') {
      console.warn("Utilisateur non autorisé");
      return res.redirect('/api/logout');
    }

    // Renvoie les informations utilisateur
    res.status(200).json(ficheUser);

  } catch (err) {
    console.error("Erreur dans getUserUdem :", err);
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
