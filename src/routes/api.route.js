const express = require('express')
const router = express.Router()

const { authenticateUser, deepAuthenticateUser } = require('../middlewares/auth/authenticateJWT')
const clean = require('../middlewares/validators/validateSession')
//const cleanPatient = require('../middlewares/validators/validatePatient')
const { ensureCsrfToken, checkCsrfTokens } = require('../middlewares/security/antiCSRF')
const { param } = require('express-validator');
const cleanId = param("id").isInt().escape()


//router.get('/patient', authenticateUser, patientController.getApiUserPatientsList)

module.exports = router
