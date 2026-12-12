const express = require('express')
const router = express.Router()
const controller = require('../controllers/messageController')
const { authenticateUser, deepAuthenticateUser } = require('../middlewares/auth/authenticateJWT')
// const { cleanRegisterUser,  } = require('../middlewares/validators/validateUser')
const { ensureCsrfToken, checkCsrfTokens } = require('../middlewares/security/antiCSRF')

router.get('/my-messages', authenticateUser, controller.myMessages)


module.exports = router;
