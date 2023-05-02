const express = require('express');

const bodyParser = require('body-parser');

const session = require('express-session')

const revuesRoutes = require('./routes/revues');

const pretRoutes = require('./routes/prets');

const filmsRoutes = require('./routes/films');

const monographiesRoutes = require('./routes/monographies');

const outilsRoutes = require('./routes/outils');

const homeRoutes= require('./routes/home');

const processusRoutes= require('./routes/processus');

const config = require('./config/config');

const app = express();

const ports = process.env.PORT || config.serverPort;

const Lib  = require("./util/lib")


//******proxy configuration global************//

const proxy = require("node-global-proxy").default;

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

// Definir proxy url dans la creation du serveur
app.set('trust proxy', '10.139.33.12');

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
app.use('/pret',pretRoutes);

app.listen(ports, () => console.log(`listening on port ${ports}`));




