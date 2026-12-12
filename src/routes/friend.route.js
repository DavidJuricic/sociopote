const express = require('express')
const router = express.Router()
const controller = require('../controllers/friendController')
const { authenticateUser, deepAuthenticateUser } = require('../middlewares/auth/authenticateJWT')
const { cleanFriend } = require('../middlewares/validators/validateFriend')
const { ensureCsrfToken, checkCsrfTokens } = require('../middlewares/security/antiCSRF')

router.get('/my-friends', authenticateUser, controller.myFriends)
router.get('/find-friend', authenticateUser, controller.findFriend)
router.post('/found-friend', authenticateUser, cleanFriend, controller.processFindFriend)

module.exports = router;
