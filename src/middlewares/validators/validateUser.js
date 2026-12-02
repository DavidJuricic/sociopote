const { param, body, query, matches, withMessage, trim, notEmpty, isLength, isAlpha, isInt } = require('express-validator');
exports.cleanRegisterUser = [
    body('civility').trim()
        .matches(/^(M|Mme|)$/).withMessage('Le champ "civilité" doit être soit "M" soit "Mme".')
        .escape(),
    body('firstname').trim()
        .not().isEmpty().withMessage('Le champ "prénom" est requis.')
        .matches(/^[a-zA-ZÀ-ÿçÇéèêëîïôöùûüÿŸ '-]+$/).withMessage('Le champ "prénom" doit être composé de lettres, d\'accents, du caractère \'ç\', du tiret et de l\'espace.')
        .isLength({ min: 2 }).withMessage('Le champ "prénom" doit faire au moins deux charactères.')
        .isLength({ max: 40 }).withMessage('Le champ "prénom" ne doit pas dépasser 40 charactères.')
        .escape(),
    body('lastname').trim()
        .not().isEmpty().withMessage('Le champ "nom" est requis.')
        .matches(/^[a-zA-ZÀ-ÿçÇéèêëîïôöùûüÿŸ '-]+$/).withMessage('Le champ "nom" doit être composé de lettres, d\'accents, du caractère \'ç\', du tiret et de l\'espace.')
        .isLength({ min: 2 }).withMessage('Le champ "nom" doit faire au moins deux charactères.')
        .isLength({ max: 40 }).withMessage('Le champ "nom" ne doit pas dépasser 40 charactères.')
        .escape(),
    body('email').trim()
        .not().isEmpty().withMessage('Le champ "email" est requis.')
        .isEmail().withMessage('Le champ "email" doit être un email.')
        .isLength({ min: 5 }).withMessage('Le champ "email" doit faire au moins 5 charactères.')
        .isLength({ max: 120 }).withMessage('Le champ "email" ne doit pas dépasser 120 charactères.')
        .escape(),
    body('password').trim()
        .not().isEmpty().withMessage('Le champ "mot de passe" est requis.')
        .isLength({ min: 8 }).withMessage('Le champ "mot de passe" doit contenir au moins 8 caractères.')
        .isLength({ max: 20 }).withMessage('Le champ "mot de passe" ne doit pas dépasser 20 charactères.')
        .matches(/[a-zA-Z]/).withMessage('Le champ "mot de passe" doit contenir au moins une lettre.')
        .matches(/[0-9]/).withMessage('Le champ "mot de passe" doit contenir au moins un chiffre.')
        .escape(),
]
exports.cleanQueryEmail = [
    query('ui').if(query('ui').not().isEmpty()).escape(),
    query('to').if(query('to').not().isEmpty()).escape()
]
exports.cleanQueryUserId = [
    query('ui').if(query('ui').not().isEmpty()).escape()
]
exports.cleanLoginUser = [
    body('email').trim()
        .not().isEmpty().withMessage('Le champ "email" est requis.')
        .isEmail().withMessage('Le champ "email" doit être un email.')
        .isLength({ min: 5 }).withMessage('Le champ "email" fait plus de 5 charactères.')
        .isLength({ max: 120 }).withMessage('Le champ "email" ne dépasse pas 120 charactères.')
        .escape(),
    body('password').trim()
        .not().isEmpty().withMessage('Le champ "mot de passe" est requis.')
        .isLength({ min: 8 }).withMessage('Le champ "mot de passe" contient au moins 8 caractères.')
        .isLength({ max: 20 }).withMessage('Le champ "mot de passe" ne dépasse pas 20 charactères.')
        .matches(/[a-zA-Z]/).withMessage('Le champ "mot de passe" contient au moins une lettre.')
        .matches(/[0-9]/).withMessage('Le champ "mot de passe" contient au moins un chiffre.')
        .escape(),
]
exports.cleanRecoverLogin = [
    body('captcha').trim()
        .escape(),
    body('captchaResult').trim()
        .not().isEmpty().withMessage("Le résultat de l'opération est requis.")
        .isInt(/*{ min: -8, max: 81 }*/).withMessage("Le résultat de l'opération doit être un nombre.")
        .escape(),
    body('email').trim()
        .not().isEmpty().withMessage('Le champ "email" est requis.')
        .isEmail().withMessage('Le champ "email" doit être un email.')
        .isLength({ min: 5 }).withMessage('Le champ "email" fait plus de 5 charactères.')
        .isLength({ max: 120 }).withMessage('Le champ "email" ne dépasse pas 120 charactères.')
        .escape()
]
exports.cleanPW = [
    body('ui').if(body('ui').not().isEmpty()).escape(),
    body('password').trim()
        .not().isEmpty().withMessage('Le champ "mot de passe" est requis.')
        .isLength({ min: 8 }).withMessage('Le champ "mot de passe" contient au moins 8 caractères.')
        .isLength({ max: 20 }).withMessage('Le champ "mot de passe" ne dépasse pas 20 charactères.')
        .matches(/[a-zA-Z]/).withMessage('Le champ "mot de passe" contient au moins une lettre.')
        .matches(/[0-9]/).withMessage('Le champ "mot de passe" contient au moins un chiffre.')
        .escape(),
]
exports.cleanUserUpdate = [
    body('civility').trim()
        .matches(/^(M|Mme|)$/).withMessage('Le champ "civilité" doit être soit "M" soit "Mme".')
        .escape(),
    body('firstname').trim()
        .not().isEmpty().withMessage('Le champ "prénom" est requis.')
        .matches(/^[a-zA-ZÀ-ÿçÇéèêëîïôöùûüÿŸ '-]+$/).withMessage('Le champ "prénom" doit être composé de lettres, d\'accents, du caractère \'ç\', du tiret et de l\'espace.')
        .isLength({ min: 2 }).withMessage('Le champ "prénom" doit faire au moins deux charactères.')
        .isLength({ max: 40 }).withMessage('Le champ "prénom" ne doit pas dépasser 40 charactères.')
        .escape(),
    body('lastname').trim()
        .not().isEmpty().withMessage('Le champ "nom" est requis.')
        .matches(/^[a-zA-ZÀ-ÿçÇéèêëîïôöùûüÿŸ '-]+$/).withMessage('Le champ "nom" doit être composé de lettres, d\'accents, du caractère \'ç\', du tiret et de l\'espace.')
        .isLength({ min: 2 }).withMessage('Le champ "nom" doit faire au moins deux charactères.')
        .isLength({ max: 40 }).withMessage('Le champ "nom" ne doit pas dépasser 40 charactères.')
        .escape()
]
exports.cleanEmailUpdate = [
    body('email').trim()
        .not().isEmpty().withMessage('Le champ "email" est requis.')
        .isEmail().withMessage('Le champ "email" doit être un email.')
        .isLength({ min: 5 }).withMessage('Le champ "email" doit faire au moins 5 charactères.')
        .isLength({ max: 120 }).withMessage('Le champ "email" ne doit pas dépasser 120 charactères.')
        .escape(),
]
exports.cleanPwUpdate = [
    body('new_password').trim()
    .not().isEmpty().withMessage('Le champ "mot de passe" est requis.')
    .isLength({ min: 8 }).withMessage('Le champ "mot de passe" contient au moins 8 caractères.')
    .isLength({ max: 20 }).withMessage('Le champ "mot de passe" ne dépasse pas 20 charactères.')
    .matches(/[a-zA-Z]/).withMessage('Le champ "mot de passe" contient au moins une lettre.')
    .matches(/[0-9]/).withMessage('Le champ "mot de passe" contient au moins un chiffre.')
    .escape(),
]
