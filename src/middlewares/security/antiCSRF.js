/*
The concept here is to add twice the same token, then to compare it: in a httpOnly cookie, and in a hidden input:
    1. add the Csrf tokens at a route that display a sensible from
    2. dont forget to add to the from the hidden input with the token (handlebars partial):
        "<input type="hidden" name="antiCsrfToken" value="{{antiCsrfToken}}">"
    3. check the Crsf tokens at the post route of the from
*/
const crypto = require('crypto')
//caduc : ne pas ajouter à chaque requete, mais juste s'assurer qu'il y en a un avec ensureCsrfToken
exports.addCsrfTokens = (req, res, next) =>{
    let antiCsrfToken = crypto.randomBytes(16).toString('hex')
    res.cookie('antiCsrfToken', antiCsrfToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 3600* 12 * 1000,
      });
      res.locals.antiCsrfToken = antiCsrfToken
      next()
}
exports.ensureCsrfToken = (req, res, next) =>{
    let antiCsrfToken = req.cookies.antiCsrfToken
    if(!antiCsrfToken){
        antiCsrfToken = crypto.randomBytes(16).toString('hex')
        res.cookie('antiCsrfToken', antiCsrfToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 3600* 12 * 1000,
        });
    }
    res.locals.antiCsrfToken = antiCsrfToken
    next()
}
exports.checkCsrfTokens = (req, res, next)=>{
    try{
        if(!req.cookies.antiCsrfToken){
            if(req.originalUrl.startsWith('/api')){
                return res.status(422).send({ message: `Expired form` });
            }
            return res.redirect('/home?alert=expired-form')
        }
        if(req.cookies.antiCsrfToken !== req.body.act){
            console.log('csrf dans erreur du middleware, cookie : ', req.cookies.antiCsrfToken, 'body : ', req.body.act)
            throw new Error('Problème de token anti-CSRF.')
        }
        res.locals.antiCsrfToken = req.body.act
        //res.clearCookie('antiCsrfToken') Ne pas enlever le cookie
        next()
    }
    catch(err){
        res.clearCookie('accessToken')
        res.clearCookie('headerInfo')
        res.clearCookie('antiCsrfToken')
        console.log(err)
        if(req.originalUrl.startsWith('/api')){
            return res.status(401).send({ message: `Authentication issue` });
        }
        return res.render('pages/home', { title: "home", alert: {level:'danger', message:"Nous avons détecté un problème. Veuillez réessayer plus tard."} })
    }
}
