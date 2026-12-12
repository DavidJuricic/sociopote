/*
Copyright © 2026 David Juricic
Tous droits réservés.
*/
require('dotenv').config({ quiet: true });
const cookieParser = require('cookie-parser');

const dbPort = process.env.SQL_PORT;
const dbUser = process.env.SQL_USER;
const dbPassword = process.env.SQL_PASSWORD;
const express = require('express');
const exphbs = require('express-handlebars');
const app = express();
//pour récupérer les données des form dans le body
app.use(express.urlencoded({ extended: true }));
//pour le cas des requetes http ayant des données dans le body
app.use(express.json());
app.use(express.static('public'))

app.use(cookieParser())
const hbs = exphbs.create({
  helpers: {
    /**exemple : {{#if_equal "/agenda/new-week-selection" url}}active{{/if_equal}}, {{else}} est facultatif*/
    if_equal: function (a, b, opts) {
      if (a == b) return opts.fn(this)
      else return opts.inverse(this)
    },
    //exemple : {{display_date user.created_at}} -> 31/03/1983
    display_date: function (date) {
      if (!date) return "";
      return date.toLocaleDateString()
    },
    //exemple : {{truncateString myString}} --> "je m'appel t..."
    truncateString: function (str) {
      if (typeof str === 'string' && str.length > 13) {
        return str.substring(0, 11) + '...';
      } else {
        return str;
      }
    },
    concat: function(a,b) {
      return a.concat('',b);
    },
    starts_with: function (stringToCheck, prefix, options) {
      if (stringToCheck.startsWith(prefix) || (prefix === "/home" && stringToCheck === "/")) {
          return options.fn(this); // Si la chaîne commence par le préfixe, affiche le contenu HTML fourni
      } else {
          return options.inverse(this);
      }
    },
    starts_with_no_slash: function (stringToCheck, prefix, options) {
      if (stringToCheck.startsWith(prefix)) {
        if(!stringToCheck.slice(prefix.length).includes('/'))
          return options.fn(this); // Si la chaîne commence par le préfixe et n'a pas de slash ensuite, affiche le contenu HTML fourni
      }
      return options.inverse(this);
    },
    json: function(context) {
      return JSON.stringify(context)
    }
  },
});
app.engine('handlebars', hbs.engine);
app.set('view engine', 'handlebars');
//the pages
app.set('views', './src/views');
//the partials, i.e. headers, footers etc.
app.set('partialsDir', './src/views/partials');

const {redirectAccMessages} = require('./src/middlewares/redirections/accountMessages.js')
app.use(redirectAccMessages)
//rendre accessible aux vues l'url de la page
app.use((req, res, next) => {
  res.locals.url=req.originalUrl;
  console.log(res.locals.url)
  next()} )

//test route
/*console.log('toto')
app.get('/toto', (req, res) => { res.send('Bienvenue sur la page de teste !'); });
*/
// Importer les routes spécifiques et les utiliser avec les préfixes
const homeRoutes = require('./src/routes/home.route.js');
app.use('/', homeRoutes);
const userRoutes = require('./src/routes/user.route.js');
app.use('/', userRoutes);
const documentationRoutes = require('./src/routes/documentation.route.js');
app.use('/', documentationRoutes);
const friendRoutes = require('./src/routes/friend.route.js');
app.use('/', friendRoutes);
const photoRoutes = require('./src/routes/photo.route.js');
app.use('/', photoRoutes);
const messageRoutes = require('./src/routes/message.route.js');
app.use('/', messageRoutes);

const adminRoutes = require('./src/routes/admin.route.js');
app.use('/admin', adminRoutes);
/*const apiRoutes = require('./src/routes/api.route.js');
app.use('/api', apiRoutes);*/

//route de gestion des images utilisateurs
const uploadsRoutes = require('./src/routes/uploads.route.js');
app.use('/uploads', uploadsRoutes)

// Route de gestion des erreurs 404
app.use((req, res, next) => {
  if(req.originalUrl.startsWith('/api')){
    return res.status(404).send({ message: `URL not found` });
  }
  res.redirect('/home?alert=404')
  //res.status(404).send("Désolé, la page demandée n'a pas été trouvée.");
});

module.exports = app
