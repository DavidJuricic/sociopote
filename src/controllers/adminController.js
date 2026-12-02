const User = require('../models/User')
const userRepo = require('../repositories/userRepository')

exports.dashboard = async (req, res) =>{
  try{
    const usersOverview = await userRepo.getUsersOverview()
    if(!usersOverview) throw new Error('model : overview not found')
    res.render('specific_pages/admin/dashboard', { title: "Dashboard", 
      usersOverview
    })
  }catch(err){
    return res.redirect('/home?alert=error')
  }
}
/*
exports.users = async (req, res) =>{
  try{
    const user = await User.getUserById(res.locals.user.id)
    if(!user) throw new Error('model : user not found')
    res.render('specific_pages/admin/users', { title: "Utilisateurs", 
      user
    })
  }catch(err){
    return res.render('home', { title: "home", alert: {level:'danger', message:"Quelque chose s'est mal passé. Vérifiez votre connexion, ou réessayer plus tard..."} })
  }
}
*/
