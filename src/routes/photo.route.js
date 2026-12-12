const express = require('express')
const router = express.Router()
const controller = require('../controllers/photoController')
const { authenticateUser, deepAuthenticateUser } = require('../middlewares/auth/authenticateJWT')
const { cleanLegend, upload, sizeFilter } = require('../middlewares/validators/validatePhoto')
const { ensureCsrfToken, checkCsrfTokens } = require('../middlewares/security/antiCSRF')

router.get('/my-photos', authenticateUser, controller.myPhotos)
router.get('/add-photo', authenticateUser, ensureCsrfToken, controller.addPhoto)
router.post('/add-photo', authenticateUser, upload.single("photo"), sizeFilter, cleanLegend, checkCsrfTokens, controller.processPhoto)

module.exports = router;
