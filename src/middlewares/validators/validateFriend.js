const { param, body, query, matches, withMessage, trim, notEmpty, isLength, isAlpha, isInt } = require('express-validator');
exports.cleanFriend = [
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
]

