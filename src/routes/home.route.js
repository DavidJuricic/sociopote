const express = require('express');
const router = express.Router();

router.get(['/', '/home'], (req, res) => {
  //res.locals.toto = 'tutu' ça reste accessible depuis le html/hbs!
  res.render('pages/home', { title: "home", alert:res.locals.alert });
});

module.exports = router;
