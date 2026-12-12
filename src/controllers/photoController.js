const Photo = require('../models/Photo')
const { validationResult, matchedData } = require('express-validator');
// const { checkToken, deleteToken, checkUserGotToken } = require('../repositories/tokenRepository')
const he = require('he');
//const streamifier = require('streamifier'); plus necessaire
const { Readable } = require("stream");
const cloudinary = require('cloudinary').v2
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

exports.myPhotos = async (req, res) => {
  try {
    const user = res.locals.user
    //TODO pagination
    const photos = await Photo.getUserPhotos(user.id)
    let photosWithUrls = undefined

    if(photos){
      photosWithUrls = photos.map(photo => ({
        ...photo,
        url: cloudinary.utils.private_download_url(
          photo.public_id,
          photo.format,
          {
            resource_type: "image",
            type: "authenticated",
            expires_at: Math.floor(Date.now() / 1000) + 3600
          }
        )
      }));
    }

    res.render('pages/photos/my_photos', {
      title: "Mes photos",
      user,
      photosWithUrls
    })
  } catch (err) {
    console.log(err)
    return res.redirect('/home?alert=error')
  }
}
exports.addPhoto = async (req, res) => {
  try {
    const user = res.locals.user
    res.render('pages/photos/add_photo', {
      title: "Ajouter une photo",
      user
    })
  } catch (err) {
    console.log(err)
    return res.redirect('/home?alert=error')
  }
}
exports.processPhoto = async (req, res) => {
  try {
    /*const user = await User.getUserById(res.locals.user.id)
    if (!user) throw new Error('model : user not found')
    for (const key in user) {
      if (typeof user[key] === 'string')
        user[key] = he.decode(user[key]);
    }*/
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('pages/photos/add-photo', {
        title: "Ajouter une photo",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') }
      });
    }
    const cleanedBody = matchedData(req);
    const { legend } = cleanedBody
    const user = res.locals.user
    //1. récupérer donnée traitées par Multer en middleware
    if (req.fileValidationError) {
      return res.render('pages/photos/add_photo', {
        title: "Ajouter une photo",
        alert: { level: 'danger', message: req.fileValidationError }
      });
    } else if (!req.file) {
      return res.render('pages/photos/add_photo', {
        title: "Ajouter une photo",
        alert: { level: 'danger', message: 'Aucun fichier n\'a été téléchargé.' }
      });
    }
    // 2) insérer une ligne dans la table MySQL photo
    const userId = user.id
    const photoId = await Photo.createNewPhoto(userId, legend)
    // 3) créer le public_id de type sociopote/users/125/photos/8492
    const public_id = `sociopote/users/${userId}/photos/${photoId}`
    // 4) envoyer à Cloudinary l'image

    // Création du flux d'upload Cloudinary
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id,
        resource_type: "image",
        type: "authenticated",
        overwrite: false
      },

      async (error, result) => {

        if (error) {
          // 5) en cas d'echec de Cloudinary supprimer la ligne juste créée dans la table photo
          await Photo.deletePhoto(photoId)
          //gérer réponse ici, car les erreurs ne peuvent pas etre propagées en dehors de la méthode cloudinary
          console.log(error)
          res.render('pages/photos/add-photo', {
            title: "Ajouter un photo",
            alert: { level: 'danger', message: 'Il y a eu une erreur avec l\'hébergeur d\'image ; veuillez réessayer plus tard.' }
          });
        }
        // console.log("result---", result)

        try {
          //confirmer la photo dans bdd table
          await Photo.validatePhoto(photoId, result.public_id, result.format)
          res.redirect('/add-photo?alert=photo-updated');
        } catch (err) {
          // 5) en cas d'echec supprimer aussi la ligne juste créée dans la table photo
          await Photo.deletePhoto(photoId)
          //si echec, supprimer l'insertion dans cloudinary. 
          console.log(err)
          cloudinary.v2.uploader.destroy(cloudinaryId, function (error, result) {
            if (error) {
              console.log(error)
              res.render('pages/photos/add_photo', {
                title: "Ajouter une photo",
                alert: { level: 'danger', message: 'Il y a eu une erreur avec l\'hébergeur d\'image.' }
              });
            } else {
              //gérer réponse
              res.render('pages/photos/add_photo', {
                title: "Ajouter une photo",
                alert: { level: 'danger', message: 'Votre image n\'a pas pu être enregistrée. Vérifiez votre connexion.' }
              });
            }
          });
        }

      }
    );
    // Conversion du Buffer Multer en flux lisible
    Readable.from([req.file.buffer]).pipe(uploadStream);

    // Si on arrive ici, l'upload a réussi.

    // 6) rerouter vers my-photo avec message de succès

  } catch (err) {
    console.log(err)
    return res.redirect('/home?alert=error')
  }
}

