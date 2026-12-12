const { param, body, query, matches, withMessage, trim, notEmpty, isLength, isAlpha, isInt } = require('express-validator');
exports.cleanLegend = [
    body('legend').trim()
        .isLength({ max: 40 }).withMessage('Le champ "prénom" ne doit pas dépasser 40 charactères.')
        .escape(),
]

const multer = require('multer');
const storage = multer.memoryStorage();

exports.upload = multer({ 
    storage: storage, 
    limits: { fileSize: 5 * 1024 * 1024 },// Limite la taille des fichiers à 5 Mo
    fileFilter: (req, file, cb) => {
      if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg' || file.mimetype === 'image/png' || file.mimetype === 'image/bmp' ||  file.mimetype === 'image/svg+xml') {
        cb(null, true); // Accepter le fichier
      } else {
        req.fileValidationError = 'Le type de fichier n\'est pas valide. Seules les images sont authorisées';
        cb(new Error('Le type de fichier n\'est pas valide. Seules les images sont authorisées'));
      }
    }
});
exports.sizeFilter = function sizeFilter(err, req, res, next) {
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
