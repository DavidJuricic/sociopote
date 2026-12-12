const express = require('express');
const router = express.Router();

router.get('/cgu', (req, res) => {
  res.render('pages/documentation/cgu', { title: "cgu", alert:res.locals.alert });
});
router.get('/confidentialite', (req, res) => {
  res.render('pages/documentation/confidentialite', { title: "confidentialite", alert:res.locals.alert });
});
router.get('/charte', (req, res) => {
  res.render('pages/documentation/charte', { title: "charte", alert:res.locals.alert });
});
router.get('/mentions-legales', (req, res) => {
  res.render('pages/documentation/mentions', { title: "mentions-legales", alert:res.locals.alert });
});
router.get('/aide', (req, res) => {
  res.render('pages/documentation/aide', { title: "aide", alert:res.locals.alert });
});
module.exports = router;
