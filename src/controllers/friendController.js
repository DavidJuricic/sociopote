const Friend = require('../models/Friend')
const { validationResult, matchedData } = require('express-validator');
// const { checkToken, deleteToken, checkUserGotToken } = require('../repositories/tokenRepository')
const cloudinary = require('cloudinary');
const he = require('he');
cloudinary.config({
  cloud_name: "dxqhz3pif",
  api_key: "833198787996494",
  api_secret: "vYdX-J1wYpfnAiIv-QgOSqvEJoU"
});

exports.myFriends = async (req, res) => {
  try {
    const user = res.locals.user
    //TODO pagination
    const friends = await Friend.getUserFriends(user.id)
    console.log("friends",friends)

    res.render('pages/friends/my_friends', {
      title: "Mes amis",
      user,
      friends
    })
  } catch (err) {
    console.log(err)
    return res.redirect('/home?alert=error')
  }
}
exports.findFriend = async (req, res) => {
  try {
    const user = res.locals.user
    res.render('pages/friends/find_friend', {
      title: "Trouver un ami",
      user,
    })
  } catch (err) {
    console.log(err)
    return res.redirect('/home?alert=error')
  }
}
exports.processFindFriend = async (req, res) => {
  try {
    const user = res.locals.user
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('pages/photos/find_friend', {
        title: "Trouver un ami",
        alert: { level: 'danger', message: errors.array().map(e => e.msg).join(' - ') }
      });
    }
    const cleanedBody = matchedData(req);
    const { firstname, lastname } = cleanedBody
    console.log("cleanedBody", cleanedBody)
    console.log("firstName, lastName", firstname, lastname)

    const peoples = await Friend.findPeoples(firstname, lastname)
    res.render('pages/friends/found_friend', {
      title: "résultat de ma recherche d'ami",
      user,
      peoples
    })
  } catch (err) {
    console.log(err)
    return res.redirect('/home?alert=error')
  }
}


