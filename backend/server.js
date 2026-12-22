// Développement local : charge backend/.env.local s'il existe (fichier ignoré par git,
// absent en production). Doit précéder tout require qui lit process.env (ex. util/database).
const envLocal = require('path').join(__dirname, '.env.local');
if (require('fs').existsSync(envLocal)) {
  require('dotenv').config({ path: envLocal });
  console.warn('*** Configuration locale chargée : ' + envLocal + ' ***');
}

const express = require('express');

const bodyParser = require('body-parser');

const session = require('express-session')

const revuesRoutes = require('./routes/revues');

const pretRoutes = require('./routes/prets');

const filmsRoutes = require('./routes/films');

const monographiesRoutes = require('./routes/monographies');

const outilsRoutes = require('./routes/outils');

const logRoutes = require('./routes/log');

const homeRoutes= require('./routes/home');

const processusRoutes= require('./routes/processus');

// config.js est facultatif en développement local (tout vient de .env.local)
const configPath = require('path').join(__dirname, 'config', 'config.js');
const config = require('fs').existsSync(configPath) ? require(configPath) : {};

const app = express();

const ports = process.env.PORT || config.serverPort || 9211;

const auth = require("./auth/auth")

const userUdemRoutes = require('./routes/userUdem');

//******proxy configuration global************//

const proxy = require("node-global-proxy").default;

const MemoryStore = require('memorystore')(session);

if (process.env.DISABLE_PROXY !== 'true') {
  proxy.setConfig(config.proxy);
  proxy.start();
}

if (process.env.AUTH_MODE === 'local') {
  console.warn('*** AUTH_MODE=local : authentification Azure AD remplacée par une connexion simulée ***');
}

//*********************************************//

app.use(bodyParser.json({ limit: '20mb' }));


app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

app.use(session({
  store: new MemoryStore({ checkPeriod: 3600000 }),
  secret: 'FXPM111-Y98QW7-36TMZAS-MN7TS-JKXD*-HFDIUH69/',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 3600000,
  }
}));

app.use(bodyParser.urlencoded({ extended : true, limit: '20mb' }));
app.use(auth.passport.initialize());
app.use(auth.passport.session());

// Definir proxy url dans la creation du serveur
app.set('trust proxy', '10.139.33.12');

app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error('Erreur lors de la déconnexion :', err);
      return res.status(500).send({ message: 'Erreur lors de la déconnexion' });
    }

    req.session.destroy((err) => {
      if (err) {
        return res.status(500).send({ message: 'Erreur lors de la destruction de la session' });
      }
      res.clearCookie('connect.sid');
      res.redirect('/not-user');
    });
  });
});



app.use('/auth', userUdemRoutes);


//controlleur revue
app.use('/revue', revuesRoutes);

//controlleur film
app.use('/film', filmsRoutes);

//controlleur film
app.use('/monographie', monographiesRoutes);

//controlleur pour les données de board
app.use('/home', homeRoutes);

//controlleur pour les processus
app.use('/processus',processusRoutes);

//controlleur pour outils
app.use('/outils',outilsRoutes);

//controlleur pour outils
app.use('/log',logRoutes);

//controlleur pour outils
app.use('/pret',pretRoutes);

//passport user
app.use('/user-udem', userUdemRoutes);

//passport user
app.get('/connect-user', function (req, res, next) {
  const token = req.session.token;
  res.status(200).json(req.session.passport.user[token]);
});

app.get('/session-info', (req, res) => {
  console.log('Session Info:', req.session);  // Affiche l'objet complet de la session
  res.json({ session: req.session });
});



app.listen(ports, () => console.log(`listening on port ${ports}`));







