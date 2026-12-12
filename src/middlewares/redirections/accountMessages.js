    //return res.redirect('//') y mettre un query string contenant un message qui permet ensuite de mettre dans 
    //le res.locals l'objet alert. C'est la seul façon de transmettre simplement des info lors d'une redirection.
exports.redirectAccMessages = (req, res, next)=>{
    const alert = req.query.alert ?? null;
    if(!alert) return next()
    switch(alert){
        case "404":
            res.locals.alert = {level:'warning', message:"Désolé, la page demandée n'a pas été trouvée."}
            break
        case "error":
            res.locals.alert = {
                level:'danger', 
                message:"Quelque chose s\'est mal passé. Veuillez vérifier votre connexion ou réessayer plus tard."
            }
            break
        case "broken-link":
            res.locals.alert = {
                level:'danger', 
                message:"Le lien n'est pas valide ou a expiré..."
            }
            break
        case "account-validated":
            res.locals.alert = {
                level:'success', 
                message:"Votre compte a bien été validé. Vous pouvez maintenant vous loguer."
            }
            break
        case "logged-in":
            const firstname = req.query.fi ?? null;
            const lastname = req.query.la ?? null;
            res.locals.alert = {
                level:'success', 
                message:`Bonjour ${firstname} ${lastname}. Vous êtes maintenant connecté.`
            }
            break   
        case "logged-out":
            res.locals.alert = {
                level:'success', 
                message:"Vous êtes bien déconnecté."
            }
            break  
        case "recover-email":
            res.locals.alert = {
                level:'success', 
                message:"Un courriel de réinitialisation de votre mot de passe vous a été envoyé. Pensez à vérifier vos courriels indésirables."
            }
            break  
        case "reinit-pw":
            res.locals.alert = {
                level:'success', 
                message:"Votre mot de passe a bien été mis à jour. Vous pouvez maintenant l'utiliser pour vous connecter."
            }
            break 
        case "profile-updated":
            res.locals.alert = {
                level:'success', 
                message:"Votre profil a bien été mis à jour. Vous pouvez maintenant vous reconnecter."
            }
            break
        case "email-updated":
            res.locals.alert = {
                level:'success', 
                message:"Votre adresse courriel a bien été mise à jour. Vous pouvez maintenant vous reconnecter."
            }
            break
        case "auth-error":
            res.locals.alert = {
                level:'warning', 
                message:"Il y a un problème d'authentification. Veuillez vous connecter."
            }
            break
        case "account-deleted":
            res.locals.alert = {
                level:'success', 
                message:"Votre compte a bien été supprimé."
            }
            break
        case "form-error":
            res.locals.alert = {
                level:'danger', 
                message:"Nous avons détecté un problème. Veuillez réessayer plus tard."
            }
            break
        case "expired-form":
            res.locals.alert = {
                level:'danger', 
                message:"Pour des raisons de sécurité, cette action n'est plus valide. Veuillez recharger la page puis recommencer dans le temps imparti."
            }
            break
        case "photo-updated":
            res.locals.alert = {
                level:'success', 
                message:"Votre photo a bien été ajouté !"
            }
            break
     }
    next()
}
