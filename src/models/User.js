const repo = require('../repositories/userRepository')
const tokenRepo = require('../repositories/tokenRepository')
const bcrypt = require('bcrypt');
//require('dotenv').config();

class User {
    static async isEmailAvailable(email) {
        return repo.findUserByEmail(email)
            .then((user) => {
                if (user) {
                    return false
                }
                return true
            })
            .catch((err) => {
                throw new Error(`Got an error with the repository : ${err.message}`)
            })
    }
    static async createNewUser(civility, firstname, lastname, email, password) {
        const salt = bcrypt.genSaltSync(10)
        const hashedPassword = bcrypt.hashSync(password, salt)
        const newUser = { civility, firstname, lastname, profile: 'client', email, password: hashedPassword }
        return repo.createNew(newUser)
            .then((user_id) => {
                return user_id
            })
            .catch((err) => {
                throw new Error(`Got an error with the repository : ${err.message}`)
            })
    }
    static async createEmailToken(user_id, token, purpose, email = null) {
        return tokenRepo.saveToken(user_id, token, purpose, email, 3600)
            .then((token_id) => { return })
            .catch((err) => { throw new Error(`Got an error with the repository : ${err.message}`) })
    }
    static async cleanOutdatedProfiles() {
        return repo.cleanUserTable(3600)
            .then((nbAffectedRows) => { return })
            .catch((err) => { throw new Error(`Got an error with the repository : ${err.message}`) })
    }
    static async cleanOutdatedTokens() {
        return tokenRepo.cleanTokenTable()
            .then((nbAffectedRows) => { return })
            .catch((err) => { throw new Error(`Got an error with the repository : ${err.message}`) })
    }
    static async confirm(user_id) {
        return repo.confirm(user_id)
            .then(() => {
                return
            })
            .catch((err) => { throw new Error(`Got an error with the repository : ${err.message}`) })
    }
    static async doIdsMatch(user, triedPassword){
        try{
            if(!user) return false
            const idsAreCorrect = await bcrypt.compare(triedPassword, user.password)
            return idsAreCorrect
        }
        catch(err){
            throw err
        }
    }
    static isBlocked(user){
        if(user.last_attempt===undefined) return false
        const timeDifference = new Date() - user.last_attempt
        if(timeDifference<60000){
            return true
        }
        return false
    }
    static async loginFailed(user, attemptLimit){
        try{
            if(user.login_attempts >= attemptLimit){
                //remettre à 0 et insérer date à last_attempt
                await repo.blockUser(user.id)
                return
            }
            //sinon incrémenter login_attempts            
            await repo.updateAttemps(user.id)
            return
        }
        catch(err){
            throw err
        }
    }
    static async reinitFailedAttempts(user){
        try{
            if(user.login_attempts===0) return
            await repo.reinitAttempts(user.id)
            return
        }
        catch(err){
            throw err
        }
    }
    static async getUserById(id){
        try{
            const user = await repo.findUserById(id)
            //if(!user) throw new Error('model : user not found')
            //si on ne fait pas d'autre méthodes pour récup les détails, s'occuper des jointures, des champs à renommer, etc...
            return user
        }
        catch(err){
            throw err
        }
    }
    static async getUserByEmail(email){
        try{
            const user = await repo.findUserByEmail(email)
            return user
        }
        catch(err){
            throw err
        }
    }
    static async setNewPW(user_id, password){
        const salt = bcrypt.genSaltSync(10)
        const hashedPassword = bcrypt.hashSync(password, salt)
        const affectedRows = await repo.updatePassword(user_id, hashedPassword)
        return affectedRows
    }
    static async update(user){
        const affectedRows = await repo.update(user)
        return affectedRows
    }
    static async updateEmail(user_id, email){
        const affectedRows = await repo.updateEmail(user_id, email)
        return affectedRows
    }
    static async delete(user_id){
        const affectedRows = await repo.delete(user_id)
        return affectedRows
    }
    static async updateUserLogo(url, userId){
        const affectedRows = await repo.insertLogo(url, userId)
        return affectedRows
    }
}   
module.exports = User
