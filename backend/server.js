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

const parseurl = require('parseurl')

const config = require('./config/config');

const app = express();

const ports = process.env.PORT || config.serverPort;

const bs = require('browser-storage')

const Lib  = require("./util/lib")

const request = require("request")

const auth = require("./auth/auth")

const userUdemRoutes = require('./routes/userUdem');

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

app.use( session( { secret: 'mela*2023*!!',
      cookie: { maxAge: 3600000 },
      rolling: true,
      resave: true,
      saveUninitialized: false
    }
  )
);

app.use(bodyParser.urlencoded({ extended : true }));
app.use(auth.passport.initialize());
app.use(auth.passport.session());


app.use(function (req, res, next) {
  if (!req.session.views) {
    req.session.views = {}
  }
  // get the url pathname
  const pathname = parseurl(req).pathname

  // count the views
  req.session.views[pathname] = (req.session.views[pathname] || 0) + 1

  next()
})
// Definir proxy url dans la creation du serveur
//app.set('trust proxy', '10.139.33.12');

app.get('/logout', function(req, res) {
  req.logOut()  // <-- not req.logout();
  if(Lib.userConnect(req)){
    Lib.userConnect(req)==[]
  }
  req.session.destroy(function() {
    res.clearCookie('connect.sid');
    res.redirect('/not-user')
  });
});
//redirection pour se connecter
app.get('/', function(req, res) {
  if(!Lib.userConnect(req)|| Lib.userConnect(req).length==0){
    res.redirect('/not-user')
  }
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







