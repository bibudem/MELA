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

const config = require('./config/config');

const app = express();

const ports = process.env.PORT || config.serverPort;

const auth = require("./auth/auth")

const userUdemRoutes = require('./routes/userUdem');

//******proxy configuration global************//

const proxy = require("node-global-proxy").default;

const MemoryStore = require('memorystore')(session);

proxy.setConfig(config.proxy);

proxy.start();

//*********************************************//

app.use(bodyParser.json());


app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

app.use(session({
  store: new MemoryStore({ checkPeriod: 3600000 }),
  secret: 'MF5L-SuBW-X4Pb3-IwD0-WZ8FV-YT9KD-Y]<Z',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 3600000, // Durée du cookie de session (par exemple 1 heure)
  }
}));

app.use(bodyParser.urlencoded({ extended : true }));
app.use(auth.passport.initialize());
app.use(auth.passport.session());

// Definir proxy url dans la creation du serveur
//app.set('trust proxy', '10.139.33.12');

app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error('Erreur lors de la déconnexion :', err);
      return res.status(500).send({ message: 'Erreur lors de la déconnexion' });
    }

    // Détruire la session et envoyer une réponse
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).send({ message: 'Erreur lors de la destruction de la session' });
      }
      res.clearCookie('connect.sid');
      //res.send({ message: 'User logout' });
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
  res.status(200).json(auth.passport.session.userConnect);
})

app.listen(ports, () => console.log(`listening on port ${ports}`));







