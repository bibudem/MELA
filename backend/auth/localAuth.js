// Authentification simulée pour le développement local (AUTH_MODE=local).
// Les utilisateurs fictifs portent les mêmes claims que le jeton Azure AD,
// donc callback.js détermine le rôle exactement comme en production.

const USERS = {
  admin: {
    given_name: 'Admin',
    family_name: 'Local',
    upn: 'admin.local@umontreal.ca',
    email: 'admin.local@umontreal.ca',
    groups: ['bib-aut-mela-gestionnaires'],
  },
  lecteur: {
    given_name: 'Lecteur',
    family_name: 'Local',
    upn: 'lecteur.local@umontreal.ca',
    email: 'lecteur.local@umontreal.ca',
    groups: ['bib-aut-mela-lecteurs'],
  },
  // Compte UdeM valide mais hors des groupes MELA -> redirigé vers /not-user
  notuser: {
    given_name: 'Externe',
    family_name: 'Local',
    upn: 'externe.local@umontreal.ca',
    email: 'externe.local@umontreal.ca',
    groups: [],
  },
};

const isLocalAuth = () => process.env.AUTH_MODE === 'local';

const pageChoix = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>MELA — connexion locale</title>
<style>
  body{font-family:system-ui,sans-serif;background:#f4f5f7;display:flex;align-items:center;justify-content:center;height:100vh;margin:0}
  .box{background:#fff;padding:2rem 2.5rem;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.1);text-align:center}
  a{display:block;margin:.8rem 0;padding:.7rem 1.2rem;border-radius:5px;color:#fff;text-decoration:none}
  .admin{background:#0d6efd}.lecteur{background:#198754}.notuser{background:#6c757d}
  small{color:#888}
</style></head><body><div class="box">
  <h2>Connexion simulée (dev local)</h2>
  <a class="admin" href="/api/auth/login?role=admin">Se connecter comme Admin (gestionnaire)</a>
  <a class="lecteur" href="/api/auth/login?role=lecteur">Se connecter comme Lecteur</a>
  <a class="notuser" href="/api/auth/login?role=notuser">Se connecter comme utilisateur non autorisé</a>
  <small>AUTH_MODE=local — Azure AD est désactivé</small>
</div></body></html>`;

function login(req, res, next) {
  const user = USERS[String(req.query.role || '').toLowerCase()];
  if (!user) {
    return res.type('html').send(pageChoix);
  }

  req.logIn({ ...user }, (err) => {
    if (err) return next(err);
    // Même structure de session que le callback Azure (routes/userUdem.js)
    const token = Math.random().toString(36).substr(2) + user.email;
    req.session.token = token;
    req.session.passport.user[token] = JSON.stringify(user);
    return res.redirect('/accueil');
  });
}

module.exports = { isLocalAuth, login };
