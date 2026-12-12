const repo = require('../repositories/friendRepository')

class Friend {

    static async createNewFriend(userId, legend) {
        const newPhoto = { userId, legend }
        return repo.createNew(newPhoto)
            .then((photo_id) => {
                return photo_id
            })
            .catch((err) => {
                throw new Error(`Got an error with the photo repository : ${err.message}`)
            })
    }
    static async validateFriend(photoId, public_id, format) {
        return repo.validate({ photoId, public_id, format })
            .then((affectedRows) => {
                return affectedRows
            })
            .catch((err) => {
                throw new Error(`Got an error with the photo repository : ${err.message}`)
            })
    }
    static async deleteFriend(photoId) {
        return repo.delete(photoId)
            .then((affectedRows) => {
                return affectedRows
            })
            .catch((err) => {
                throw new Error(`Got an error with the photo repository : ${err.message}`)
            })
    }
    //TODO prévoir données de pagination 
    static async getUserFriends(userId) {
        return repo.selectUserFriends(userId)
            .then((friends) => {
                return friends
            })
            .catch((err) => {
                throw new Error(`Got an error with the photo repository : ${err.message}`)
            })
    }
    static async findPeoples(firstname, lastname) {
        return repo.selectUsers(firstname, lastname)
            .then((peoples) => {
                return peoples
            })
            .catch((err) => {
                throw new Error(`Got an error with the photo repository : ${err.message}`)
            })
    }
    
}
module.exports = Friend
