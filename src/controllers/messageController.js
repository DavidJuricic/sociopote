const User = require('../models/User')
// const { validationResult, matchedData } = require('express-validator');
// const { checkToken, deleteToken, checkUserGotToken } = require('../repositories/tokenRepository')
const he = require('he');

exports.myMessages = async (req, res) => {
  try {
    const user = await User.getUserById(res.locals.user.id)
    if (!user) throw new Error('model : user not found')
    for (const key in user) {
      if (typeof user[key] === 'string')
        user[key] = he.decode(user[key]);
    }

    res.render('pages/messages/my_messages', {
      title: "Mes messages",
      user
    })
  } catch (err) {
    console.log(err)
    return res.redirect('/home?alert=error')
  }
}
