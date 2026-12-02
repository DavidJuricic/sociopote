const express = require('express')
const router = express.Router()
const controller = require('../controllers/userController')
const { authenticateUser, deepAuthenticateUser, authenticateAdmin, deepAuthenticateAdmin } = require('../middlewares/auth/authenticateJWT')
const { cleanRegisterUser, 
  cleanLoginUser, 
  cleanUserUpdate, 
  cleanQueryEmail, 
  cleanRecoverLogin, 
  cleanPW,
  cleanEmailUpdate, 
  cleanPwUpdate,
  cleanQueryUserId } = require('../middlewares/validators/validateUser')
const { ensureCsrfToken, checkCsrfTokens } = require('../middlewares/security/antiCSRF')
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage, 
    limits: { fileSize: 1 * 1024 * 1024 },// Limite la taille des fichiers à 1 Mo
    fileFilter: (req, file, cb) => {
      if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg' || file.mimetype === 'image/png' || file.mimetype === 'image/bmp' ||  file.mimetype === 'image/svg+xml') {
        cb(null, true); // Accepter le fichier
      } else {
        req.fileValidationError = 'Le type de fichier n\'est pas valide. Seules les images sont authorisées';
        cb(new Error('Le type de fichier n\'est pas valide. Seules les images sont authorisées'));
      }
    }
});
function sizeFilter(err, req, res, next) {
  if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
          req.fileValidationError = 'Erreur lors du téléchargement de l\'image : fichier trop lourd.';
      } else {
          req.fileValidationError = 'Erreur lors du téléchargement de l\'image';
      }
  } else {
      req.fileValidationError = 'Erreur avec le serveur lors du téléchargement de l\'image';
  }
  next()
}
router.get('/register', controller.registerPrint)
router.post('/register', cleanRegisterUser,controller.registerProcess)

router.get('/verify-email',/*(req, res, next)=>{console.log('--route /verify-email : ',req.query); next()},*/cleanQueryEmail, controller.emailVerify)

router.get('/login',/*(req, res, next)=>{console.log('--route /login : ',req.body); next()},*/ ensureCsrfToken, controller.loginPrint)
router.post('/login', checkCsrfTokens, cleanLoginUser, controller.loginProcess)

router.get('/recover-login', ensureCsrfToken, controller.recoverLoginPrint)
router.post('/recover-login', checkCsrfTokens, cleanRecoverLogin, controller.recoverLoginProcess)
router.get('/new-pw', ensureCsrfToken, cleanQueryEmail, controller.newPWPrint)
router.post('/new-pw', checkCsrfTokens, cleanPW, controller.newPWProcess)

router.get('/unlog', controller.unlog)

router.get('/my-profile', authenticateUser, controller.profilePrint)

router.get('/my-profile/update', authenticateUser, ensureCsrfToken, controller.updatePrint)
router.post('/my-profile/update', deepAuthenticateUser, checkCsrfTokens, cleanUserUpdate, controller.updateProcess)

router.get('/my-profile/email-update', authenticateUser, ensureCsrfToken, controller.emailUpdatePrint)
router.post('/my-profile/email-update', authenticateUser, checkCsrfTokens, cleanEmailUpdate, controller.emailUpdateProcess)

router.get('/my-profile/validate-new-email', deepAuthenticateUser, cleanQueryEmail, controller.validateNewEmail)

router.get('/my-profile/pw-update', authenticateUser, ensureCsrfToken, controller.pwUpdatePrint)
router.post('/my-profile/pw-update', deepAuthenticateUser, checkCsrfTokens, cleanPwUpdate, controller.pwUpdateProcess)

router.get('/my-profile/delete', authenticateUser, ensureCsrfToken, cleanQueryUserId, controller.delete)
router.post('/my-profile/delete', deepAuthenticateUser, checkCsrfTokens, cleanPW, controller.deleteConfirmed)

//router.get('/my-profile/image-update', authenticateUser, ensureCsrfToken, controller.logoUpdatePrint)
/*router.post('/my-profile/image-update', deepAuthenticateUser, 
  upload.single("image"), sizeFilter, checkCsrfTokens, controller.imageUpdateProcess)
*/
// /!\ L'ordre de ces middlewares est extrêmement important.
/*
router.get('/:id', (req, res) => {
  const productId = req.params.id;
  res.send(`Détails du produit ${productId}`);
});*/

module.exports = router
