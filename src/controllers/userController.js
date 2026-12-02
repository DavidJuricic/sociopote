const User = require('../models/User')
const { validationResult, matchedData } = require('express-validator');
const crypto = require('crypto')
const jwt = require('jsonwebtoken');
const { checkToken, deleteToken, checkUserGotToken } = require('../repositories/tokenRepository')
const emailManage = require('../utils/emailManage')
const Captcha = require('../utils/captcha')
const streamifier = require('streamifier');
const cloudinary = require('cloudinary');
const he = require('he');
cloudinary.config({
  cloud_name: "dxqhz3pif",
  api_key: "833198787996494",
  api_secret: "vYdX-J1wYpfnAiIv-QgOSqvEJoU"
});
exports.registerPrint = (req, res) => {
  res.render('specific_pages/user/register', { title: "register" });
}
exports.registerProcess = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('specific_pages/user/register', {
        title: "register",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') }
      });
    }
    //recuperation du body nettoyé par express validator récupérable avec matchedData()
    const cleanedBody = matchedData(req);
    const { civility, firstname, lastname, email, password } = cleanedBody
    //1. verifier que l'email est dispo
    const emailIsAvailable = await User.isEmailAvailable(email)

    if (!emailIsAvailable) {
      return res.render('specific_pages/user/register', {
        title: "register",
        alert: { level: 'danger', message: `L'adresse email "${email}" est déjà utilisée ! Si vous pensez qu'il s'agit d'une erreur, veuillez contacter le support.` }
      })
    }
    //2. insérer en bdd avec vide à confirmed_at
    const user_id = await User.createNewUser(civility, firstname, lastname, email, password)
    //3. créer un token de vérif pour email
    let verifToken = crypto.randomBytes(16).toString('hex')
    //4. mettre dans tables des token de la bdd : token, user-id, date, et date d'expiration
    await User.createEmailToken(user_id, verifToken, "email_verif")
    //5. envoyer email
    const emailBody = `Bonjour ${firstname} ${lastname}, veuillez suivre sur ce lien pour valider votre inscription sur la plateforme Psychopote :
        
    ${process.env.SITE_URL || 'localhost:9000'}/verify-email?ui=${user_id}&to=${verifToken}
    
    Si le lien n'est pas cliquable, veuillez le copier-coller dans la barre d'adresse de votre navigateur.`
    const info = await emailManage.send(email, 'Inscription sur Psychopote', emailBody)
    //7. nettoyer bdd des profiles non vérifiés périmés avec created_at
    try {
      await User.cleanOutdatedProfiles()
      //8. nettoyer vieux token
      await User.cleanOutdatedTokens()
      //fin de la 1r etape d'inscription
    } catch (err) {
      console.log('nettoyage vieux tokens', err)
    }
    //6. orienter vers page acceuil + message succès vérifiez vos email
    res.render('specific_pages/user/register', {
      title: "register", alert: {
        level: 'success',
        message: 'Un courriel de vérification vous a été envoyé. Pensez à vérifier vos courriels indésirables.'
      }
    });
  } catch (err) {
    console.log('controller---', err)
    res.render('specific_pages/user/register', {
      title: "register",
      alert: { level: 'danger', message: 'Quelque chose s\'est mal passé, veuillez reessayer plus tard...' }
    });
  }
}
exports.emailVerify = async (req, res) => {
  try {
    const user_id = req.query.ui ? parseInt(req.query.ui) : null;
    const token = req.query.to ?? null;
    //1. vérifier id et token reçu avec ceux de la bdd et le supprimer
    const bddToken = await checkToken(user_id, token, "email_verif")
    if (bddToken.id) {
      await deleteToken(bddToken.id)
    }
    if (!bddToken.valid) {
      return res.redirect('/home?alert=broken-link')
    }
    //2. si bon, m à j bdd confirmed_at. sinon ça passe automatiquement dans err
    await User.confirm(user_id)
    //3. envoyer à acceuil + message ok et invitation à se loguer
    res.redirect('/home?alert=account-validated');
  } catch (err) {
    console.log('erreur : --- ', err)
    return res.redirect('/home?alert=error')
  }
}
exports.loginPrint = (req, res) => {
  res.render('specific_pages/user/login', { title: "login" });
}

exports.loginProcess = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('specific_pages/user/login', {
        title: "login",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') }
      })
    }
    const cleanedBody = matchedData(req)
    const { email, password } = cleanedBody
    const bddUser = await User.getUserByEmail(email)
    if (bddUser === undefined) {
      return res.render('specific_pages/user/login', {
        title: "login",
        alert: { level: 'danger', message: "Email inconnu." }
      });
    }
    //1. vérifier que l'utilisateur n'est pas bloqué
    if (User.isBlocked(bddUser)) {
      return res.render('specific_pages/user/login', {
        title: "login",
        alert: {
          level: 'warning',
          message: "Vous avez fait trop de tentatives infructueuses. Vous devez attendre une minute depuis la dernière tentative avant de pouvoir réessayer."
        }
      });
    }
    //2. comparer les mots de passe/email
    const idsAreCorrect = await User.doIdsMatch(bddUser, password)
    //3. si pas bon, compter le nb de tentatives
    const attemptLimit = 4
    if (!idsAreCorrect) {
      await User.loginFailed(bddUser, attemptLimit)
      //4. et revoyer msg d'échec
      return res.render('specific_pages/user/login', {
        title: "login",
        alert: { level: 'danger', message: "Problème d'authentification. Vérifiez vos identifiants." }, bddUser, attemptLimit
      });
    }
    //5. si bon, remettre à 0 le compteur des echecs
    await User.reinitFailedAttempts(bddUser)
    //5.5 Si l'utilisateur n'a pas encore fait valider son compte, lui signaler avec une alerte
    if (!bddUser.confirmed_at) {
      return res.render('specific_pages/user/login', {
        title: "login",
        alert: {
          level: 'warning', message:
            "Avant de pouvoir vous connecter, vous devez valider votre compte en cliquant sur le lien qui vous a été envoyé à votre adresse couriel."
        }
      });
    }
    //6. et créer token user
    const { firstname, lastname, id, profile } = bddUser
    let token = jwt.sign({
      id,
      firstname,
      lastname,
      profile
    },
      process.env.SECRET_JWT, { expiresIn: 10800 }
    )
    //7. renvoyer vers page acceuil avec cookie et msg succès
    res.cookie('accessToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 3600 * 12 * 1000,
    });
    res.cookie('headerInfo', JSON.stringify({ firstname, lastname }), {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 3600 * 12 * 1000,
    });
    res.redirect(`home?alert=logged-in&fi=${firstname}&la=${lastname}`);
  } catch (err) {
    console.log('--- erreur :', err)
    return res.render('specific_pages/user/login', { title: "login", alert: { level: 'danger', message: "Quelque chose s'est mal passé, veuillez réessayer plus tard..." } })
  }
}

exports.unlog = (req, res) => {
  res.clearCookie('accessToken')
  res.clearCookie('headerInfo')
  res.clearCookie('antiCsrfToken')
  res.redirect('/home?alert=logged-out');
}
const fs = require('fs');
const path = require('path');
const uploadsRoot = path.join(process.cwd(), 'uploads');
exports.profilePrint = async (req, res) => {
  try {
    const user = await User.getUserById(res.locals.user.id)
    if (!user) throw new Error('model : user not found')
    for (const key in user) {
      if (typeof user[key] === 'string')
        user[key] = he.decode(user[key]);
    }
    //check user image to allow to display it
    for (const ext of ['.jpeg', '.jpg', '.png', '.bmp', '.svg', '.xml']) {
      const filePathLogo = path.join(uploadsRoot, 'logo', `${user.id}${ext}`);
      if (fs.existsSync(filePathLogo))
        user.logoExists = true;
      const filePathSignature = path.join(uploadsRoot, 'signature', `${user.id}${ext}`);
      if (fs.existsSync(filePathSignature))
        user.signatureExists = true;
    }
    res.render('specific_pages/user/myProfile', {
      title: "profile",
      user
    })
  } catch (err) {
    return res.redirect('/home?alert=error')
  }
}

exports.recoverLoginPrint = (req, res) => {
  return res.render('specific_pages/user/recoverLogin', { title: "recover login", captcha: Captcha.generate() })
}
exports.recoverLoginProcess = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('specific_pages/user/recoverLogin', {
        title: "recover login",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') },
        captcha: Captcha.generate()
      });
    }
    //recuperation du body nettoyé par express validator récupérable avec matchedData()
    const cleanedBody = matchedData(req);
    const { email, captcha, captchaResult } = cleanedBody
    //0. verifier captcha
    if (!Captcha.check(captcha, captchaResult)) {
      return res.render('specific_pages/user/recoverLogin', {
        title: "recover login",
        alert: { level: 'danger', message: "La réponse à l'opération est incorrect. Veuillez réessayer." },
        captcha: Captcha.generate()
      });
    }
    //1. verifier avec email que l'utilisateur existe et prendre nom prénom id...
    const user = await User.getUserByEmail(email)
    if (!user) {
      return res.render('specific_pages/user/recoverLogin', {
        title: "recover login",
        alert: { level: 'danger', message: 'adresse courriel inconnue. Vérifiez vos identifiants.' },
        captcha: Captcha.generate()
      });
    }
    //2. creer token de vérif
    const verifToken = crypto.randomBytes(16).toString('hex')
    //3. mettre dans tables des token de la bdd : token, user-id, date, et date d'expiration
    await User.createEmailToken(user.id, verifToken, "password_reset")
    //4. envoyer email
    const emailBody = `Bonjour ${user.firstname} ${user.lastname}, veuillez suivre sur ce lien pour réinitialiser votre mot de passe sur la plateforme Psychopote :
        
    ${process.env.SITE_URL || 'localhost:9000'}/new-pw?ui=${user.id}&to=${verifToken}
    
    Si le lien n'est pas cliquable, veuillez le copier-coller dans la barre d'adresse de votre navigateur.`
    const info = await emailManage.send(email, 'Réinitialisez votre mot de passe sur Psychopote', emailBody)
    //5. afficher message succes
    res.redirect('/home?alert=recover-email');
    //6. nettoyer bdd des profiles non vérifiés périmés avec created_at
    try {
      await User.cleanOutdatedProfiles()
      //7. nettoyer vieux token
      await User.cleanOutdatedTokens()
      //fin de la 1r etape de réinitialisation du mp
    } catch (err) {
      console.log('nettoyage vieux tokens', err)
    }
  } catch (err) {
    console.log('--recoverLogin', err)
    res.render('specific_pages/user/recoverLogin', {
      title: "recover login",
      alert: { level: 'danger', message: "Quelque chose s'est mal passé, veuillez réessayer plus tard..." },
      captcha: Captcha.generate()
    });
  }
}
exports.newPWPrint = async (req, res) => {
  try {
    const user_id = req.query.ui ? parseInt(req.query.ui) : null;
    const token = req.query.to ?? null;
    //1. vérifier id et token
    const bddToken = await checkToken(user_id, token, 'password_reset')
    if (!bddToken.valid) {
      return res.redirect('/home?alert=broken-link')
    }
    //2. prendre nom prenom
    const user = await User.getUserById(user_id)
    if (!user) throw new error('user not found')
    //3. afficher form
    return res.render('specific_pages/user/newPassword', { title: "New password", ui: user_id, user })
  } catch (err) {
    console.log('erreur : --- ', err)
    return res.redirect('/home?alert=error')
  }
}
exports.newPWProcess = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('specific_pages/user/newPassword', {
        title: "New password",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') }
      });
    }
    //recuperation du body nettoyé par express validator récupérable avec matchedData()
    const cleanedBody = matchedData(req);
    const { ui, password } = cleanedBody
    //1. vérifier que l'utilisateur existe
    const user = await User.getUserById(ui)
    if (!user) throw new Error('user not found')
    //2. re-vérifier que user_id a bien un token de nouveau mp
    const bddToken = await checkUserGotToken(ui, 'password_reset')
    if (!bddToken.valid) {
      return res.render('home?alert=form-error')
    }
    //3. màj MP
    const affectedRows = await User.setNewPW(ui, password)
    //4. nettoyer token
    try { await deleteToken(bddToken.id) }
    catch (er) { console.log('erreur : --- ', er) }
    //5. rediriger avec succès
    res.redirect('/home?alert=reinit-pw')
  } catch (err) {
    console.log('erreur : --- ', err)
    return res.redirect('/home?alert=error')
  }
}

exports.updatePrint = async (req, res) => {
  try {
    const user = await User.getUserById(res.locals.user.id)
    if (!user) throw new Error('model : user not found')
    for (const key in user) {
      if (typeof user[key] === 'string')
        user[key] = he.decode(user[key]);
    }
    res.render('specific_pages/user/update', { title: "Profile update", user });
  } catch (err) {
    console.log('--- erreur :', err)
    return res.render('specific_pages/user/login?alert=error')
  }
}
exports.updateProcess = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('specific_pages/user/update', {
        title: "Update",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') }
      });
    }
    const user = matchedData(req);
    user.civility = ''
    user.id = res.locals.user.id
    const affectedRows = await User.update(user)
    if (affectedRows === 0) throw new Error('user not found')
    res.clearCookie('accessToken')
    res.clearCookie('headerInfo')
    res.redirect('/home?alert=profile-updated');
  } catch (err) {
    console.log('--- erreur :', err)
    return res.redirect('/login?alert=error')
  }
}
exports.emailUpdatePrint = (req, res) => {
  try {
    const user = res.locals.user
    if (!user) throw new Error('model : user not found')
    res.render('specific_pages/user/emailUpdate', { title: "Email update", user });
  } catch (err) {
    console.log('--- erreur :', err)
    return res.render('specific_pages/user/emailUpdate', {
      title: "Email update", alert: {
        level: 'danger',
        message: "Quelque chose s'est mal passé, veuillez réessayer plus tard..."
      }
    })
  }
}
exports.emailUpdateProcess = async (req, res) => {
  try {
    const user = res.locals.user
    if (!user) throw new Error('model : user not found')
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('specific_pages/user/emailUpdate', {
        title: "Email update",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') }
      });
    }
    const cleanedBody = matchedData(req);
    const newEmail = cleanedBody.email
    const bddUser = await User.getUserById(res.locals.user.id)
    if (!user) throw new Error('model : user not found')
    if (newEmail === bddUser.email) {
      return res.render('specific_pages/user/emailUpdate', {
        title: "Email update",
        alert: { level: 'warning', message: "La nouvelle adresse courriel est la même que celle déjà enregistée..." }
      });
    }
    let verifToken = crypto.randomBytes(16).toString('hex')
    await User.createEmailToken(user.id, verifToken, "email_verif", newEmail)
    const emailBody = `Bonjour ${user.firstname} ${user.lastname}, veuillez suivre sur ce lien pour valider votre changement de mot de passe sur la plateforme Psychopote :
        
    ${process.env.SITE_URL || 'localhost:9000'}/my-profile/validate-new-email?ui=${user.id}&to=${verifToken}
    
    Si le lien n'est pas cliquable, veuillez le copier-coller dans la barre d'adresse de votre navigateur.`
    const info = await emailManage.send(newEmail, `Changement d'adresse courriel`, emailBody)
    res.render('specific_pages/user/emailUpdate', {
      title: "My profile", user, alert: {
        level: 'success',
        message: "Un courriel de vérification vous a été envoyé à votre nouvelle adresse courriel. Veuillez le suivre pour valider la modification."
      }
    });
  } catch (err) {
    console.log('--- erreur :', err)
    return res.render('specific_pages/user/emailUpdate', {
      title: "Email update", alert: {
        level: 'danger',
        message: "Quelque chose s'est mal passé, veuillez réessayer plus tard..."
      }
    })
  }
}
exports.validateNewEmail = async (req, res) => {
  try {
    //1. récupérer id et token du mail
    const emailUserId = req.query.ui ? parseInt(req.query.ui) : null;
    const emailToken = req.query.to ?? null;
    //2. récupérer token et mail de la bdd
    const bddToken = await checkToken(emailUserId, emailToken, "email_verif")
    if (!bddToken.valid) {
      await deleteToken(bddToken.id)
      return res.redirect('/home?alert=broken-link')
    }
    //3. comparer token bdd et token mail 
    if (emailToken !== bddToken.token) {
      throw new Error('Tokens are not the same!!!')
    }
    //4. m à j user de bdd
    await User.updateEmail(emailUserId, bddToken.new_email)
    //5. deconnexion
    res.clearCookie('accessToken')
    res.clearCookie('headerInfo')
    //6. envoyer msg succès
    res.redirect('/home?alert=email-updated');
    //7. supprimer token de bdd
    await deleteToken(bddToken.id)
  } catch (err) {
    console.log('erreur : --- ', err)
    return res.redirect('/home?alert=error')
  }
}
exports.pwUpdatePrint = async (req, res) => {
  try {
    const user = res.locals.user
    if (!user) throw new Error('model : user not found')
    res.render('specific_pages/user/pwUpdate', {
      title: "PW update",
      user
    })
  } catch (err) {
    console.log('erreur : --- ', err)
    return res.redirect('/home?alert=error')
  }
}
exports.pwUpdateProcess = async (req, res) => {
  try {
    //1. validator   
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('specific_pages/user/update', {
        title: "Update",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') }
      });
    }
    const cleanedBody = matchedData(req);
    const { new_password } = cleanedBody
    const user = res.locals.user
    //2. comparaison des 2 mp entrés ? a priori non, ça se fait en front seulement, ça relève de l'UX
    //3. modifier bdd
    const affectedRows = await User.setNewPW(user.id, new_password)
    //4. envoyer email d'information
    const emailBody = `Bonjour ${user.firstname} ${user.lastname}, 
    Votre mot de passe sur la plateform Psychopote a été changé. Si ce n'ai pas vous, veuillez contacter dès que possible le support.`
    const info = await emailManage.send(user.email, `Changement de mot de passe`, emailBody)
    //5.deconnexion
    res.clearCookie('accessToken')
    res.clearCookie('headerInfo')
    //6. message de succès
    res.redirect('/home?alert=reinit-pw');
  } catch (err) {
    console.log('erreur : --- ', err)
    return res.redirect('/home?alert=error')
  }
}
exports.delete = (req, res) => {
  //1. afficher form avec demande du mot de passe
  try {
    const user = res.locals.user
    if (!user) throw new Error('model : user not found')
    res.render('specific_pages/user/delete', {
      title: "Delete account",
      ui: user.id
    })
  } catch (err) {
    console.log('erreur : --- ', err)
    return res.redirect('/home?alert=error')
  }
}
exports.deleteConfirmed = async (req, res) => {
  try {
    //1. comparer les identifiants du user
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('specific_pages/user/delete', {
        title: "Delete account",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') }
      });
    }
    const cleanedBody = matchedData(req);
    const { ui, password } = cleanedBody
    const connectedUser = res.locals.user
    const idsAreCorrect = await User.doIdsMatch(connectedUser, password)
    if (!idsAreCorrect) {
      res.clearCookie('accessToken')
      res.clearCookie('headerInfo')
      return res.redirect('/login?alert=auth-error');
    }
    //2. supprimer utilisateur de la bdd
    await User.delete(ui)
    //2.5. supprimer son logo...
    for (const ext of ['.jpeg', '.jpg', '.png', '.bmp', '.svg', '.xml']) {
      const logoPath = path.join(uploadsRoot, 'logo', `${connectedUser.id}${ext}`);
      if (fs.existsSync(logoPath)) {
        fs.unlinkSync(logoPath);
      }
      const signaturePath = path.join(uploadsRoot, 'signature', `${connectedUser.id}${ext}`);
      if (fs.existsSync(signaturePath)) {
        fs.unlinkSync(signaturePath);
      }
    }
    /*const cloudinaryId = 'user-logo-' + ui
    await cloudinary.v2.uploader.destroy(cloudinaryId, function(er, _) {
      if(er){
        console.log(er)
      }
    });*/
    //3. suppr cookies 
    res.clearCookie('accessToken')
    res.clearCookie('headerInfo')
    //4. rediriger  
    res.redirect('/home?alert=account-deleted');
  } catch (err) {
    console.log('erreur : --- ', err)
    return res.redirect('/home?alert=error')
  }
}

exports.imageUpdateProcess = async (req, res) => {
  try {
    //1. récupérer donnée traitées par Multer
    if (req.fileValidationError) {
      return res.render('specific_pages/user/imageUpdate', {
        title: "Image update",
        alert: { level: 'danger', message: req.fileValidationError }
      });
    } else if (!req.file) {
      //res.locals.act = req.body.act
      return res.render('specific_pages/user/imageUpdate', {
        title: "Image update",
        alert: { level: 'danger', message: 'Aucun fichier n\'a été téléchargé.' }
      });
    }
    const userId = res.locals.user.id
    // /!\ Cloudinary n'est pas adapté pour des données sensibles telles que les signatures... préférer en local sécurisé /!\ 
    // 1) supprimer si déjà existant
    imageType = req.body.type //logo ou signature
    for (const ext of ['.jpeg', '.jpg', '.png', '.bmp', '.svg', '.xml']) {
      const filePath = path.join(uploadsRoot, imageType, `${userId}${ext}`);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    await fs.promises.writeFile(
      path.join(uploadsRoot, imageType, `${userId}${path.extname(req.file.originalname).toLowerCase()}`),
      req.file.buffer
    );
    res.render('specific_pages/user/imageUpdate', {
      title: "Image update",
      alert: { level: 'success', message: 'Votre image a été mise à jour.' }
    }); 

    /*
    const fileBuffer = req.file.buffer;
    const cloudinaryId = 'user-logo-' + userId
    //2. vérifier connexion avec bdd avant de lancer Cloudinary qui écrasera définitivement l'image précédente
    await User.getUserById(res.locals.user.id)
    //3. insérer dans cloudinary
    const bufferStream = streamifier.createReadStream(fileBuffer);
    //Remarque Cloudinary : on peu ajouter d'autres paramètre, tel que { width: 300, height: 200, crop: "fill" }, mais ces transformations sont limité à 25k/mois
    //une insertion compte pour une transfo, et avec les paramètres précédents ça fait 2 de plus !
    //Si une image existante a déjà le même id dans le répertoire de cloudinary, elle sera remplacée par la nouvelle image téléchargée
    const uploadStream = cloudinary.v2.uploader.upload_stream({ folder: 'psychopote-logos', public_id: cloudinaryId },
      async (error, result) => {
        if (error) {
          //gérer réponse ici, car les erreurs ne peuvent pas etre propagées en dehors de la méthode cloudinary
          console.log(error)
          res.render('specific_pages/user/logoUpdate', {
            title: "Logo update",
            alert: { level: 'danger', message: 'Il y a eu une erreur avec l\'hébergeur d\'image ; veuillez réessayer plus tard.' }
          });
        } else {
          try{
            //insérer url du logo dans bdd table user
            await User.updateUserLogo(result.secure_url, res.locals.user.id)
            res.redirect('/my-profile?alert=logo-updated');  
          }catch(err){
            //si echec, supprimer l'insertion dans cloudinary. Problème, l'image d'origine aura qd meme été supprimée.
            console.log(err)
            cloudinary.v2.uploader.destroy(cloudinaryId, function(error, result) {
              if(error){
                console.log(error)
                res.render('specific_pages/user/logoUpdate', {
                  title: "Logo update",
                  alert: { level: 'danger', message: 'Il y a eu une erreur avec l\'hébergeur d\'image.' }
                });
              }else{
                //gérer réponse
                res.render('specific_pages/user/logoUpdate', {
                  title: "Logo update",
                  alert: { level: 'danger', message: 'Votre image n\'a pas pu être enregistrée. Vérifiez votre connexion.' }
                });
              }
            });
          }
        }
      }
    )
    bufferStream.pipe(uploadStream);
    */
  } catch (err) {
    console.log('--- erreur :', err)
    return res.render('specific_pages/user/imageUpdate', {
      title: "Image update",
      alert: { level: 'danger', message: 'Il y a un eu problème. Vérifiez votre connexion ou réessayez plus tard.' }
    })
  }
}
