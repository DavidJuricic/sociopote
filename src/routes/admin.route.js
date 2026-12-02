const express = require('express');
const router = express.Router();
const controller = require('../controllers/adminController')

router.get('/', controller.dashboard);
/*router.get('/users', controller.users);*/

module.exports = router;
