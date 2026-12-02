const jwt = require('jsonwebtoken');
const { findUserById, areJwtInfoCorrect } = require('../../repositories/userRepository')

exports.authenticateUser = (req, res, next) => {
    const accessToken = req.cookies.accessToken || null
    if (accessToken == null) {
        return displayAuthError(req, res)
    }
    jwt.verify(accessToken, process.env.SECRET_JWT, (err, user) => {
        if (err) {
            return displayAuthError(req, res)
        }
        res.locals.user = user;
        next();
    });
}
exports.deepAuthenticateUser = (req, res, next) => {
    const { accessToken } = req.cookies
    if (accessToken == null) {
        return displayAuthError(req, res)
    }
    jwt.verify(accessToken, process.env.SECRET_JWT, (err, jwtUser) => {
        if (err) {
            return displayAuthError(req, res)
        }
        findUserById(jwtUser.id)
            .then(bddUser => {
                const jwtAndBddMatch = doJwtAndBddMatch(jwtUser, bddUser)
                if (!jwtAndBddMatch) {
                    return displayAuthError(req, res)
                }
                res.locals.user = bddUser;
                next()
            })
            .catch(err => {
                return res.redirect('/home?alert=error')
            })
    });
}
exports.authenticateAdmin = (req, res, next) => {
    const { accessToken } = req.cookies
    if (accessToken == null) {
        return displayAuthError(req, res)
    }
    jwt.verify(accessToken, process.env.SECRET_JWT, (err, jwtUser) => {
        if (err) {
            return displayAuthError(req, res)
        }
        if (jwtUser.profile !== 'admin') {
            return displayAuthError(req, res)
        }
        res.locals.user = jwtUser;
        next();
    });
}
exports.deepAuthenticateAdmin = (req, res, next) => {
    const { accessToken } = req.cookies
    if (accessToken == null) {
        return displayAuthError(req, res)
    }
    jwt.verify(accessToken, process.env.SECRET_JWT, (err, jwtUser) => {
        if (err || jwtUser.profile !== 'admin') {
            return displayAuthError(req, res)
        }
        findUserById(jwtUser.id)
            .then(bddUser => {
                const jwtAndBddMatch = doJwtAndBddMatch(jwtUser, bddUser)
                if (!jwtAndBddMatch) {
                    return displayAuthError(req, res)
                }
                res.locals.user = bddUser;
                next()
            })
            .catch(err => {
                return res.redirect('/home?alert=error')
            })
    });
}
function displayAuthError(req, res) {
    res.clearCookie('accessToken')
    res.clearCookie('headerInfo')
    res.clearCookie('antiCsrfToken')
    if(req.originalUrl.startsWith('/api')){
        return res.status(401).send({ message: `Authentication issue`});
    }
    if(req.originalUrl.startsWith('/uploads')){
        return res.status(401).send('Dossier non autorisé');
    }
    return res.redirect('/home?alert=auth-error')
}
function doJwtAndBddMatch(jwtUser, bddUser) {
    if (
        jwtUser.id === bddUser.id && 
        jwtUser.firstname === bddUser.firstname && 
        jwtUser.lastname === bddUser.lastname && 
        jwtUser.profile === bddUser.profile
    ) {
        return true
    }
    return false
}
