const express = require('express')
const router = express.Router()
const path = require('path');
const fs = require('fs');
const { authenticateUser } = require('../middlewares/auth/authenticateJWT')
const uploadsRoot = path.join(process.cwd(), 'uploads');

router.get('/:type/:filename', authenticateUser, (req, res) => {
  const { type, filename } = req.params;
  // Extraire le nom sans extension
  const baseName = path.parse(filename).name;
  // Vérification utilisateur
  if (String(baseName) !== String(res.locals.user.id)) {
    return res.sendFile(path.join(uploadsRoot, 'empty.png'));
  }
   // Vérifier l'existence du fichier avec différentes extension possibles
  for (const ext of ['.jpeg', '.jpg', '.png', '.bmp', '.svg', '.xml']) {
    const filePath = path.join(uploadsRoot, type, `${baseName}${ext}`);
    if (fs.existsSync(filePath)) {
      return res.sendFile(filePath);
    }
  }
  return res.sendFile(path.join(uploadsRoot, 'empty.png'));
});

module.exports = router
