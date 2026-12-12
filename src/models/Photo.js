const repo = require('../repositories/photoRepository')

class Photo {

    static async createNewPhoto(userId, legend) {
        const newPhoto = { userId, legend }
        return repo.createNew(newPhoto)
            .then((photo_id) => {
                return photo_id
            })
            .catch((err) => {
                throw new Error(`Got an error with the photo repository : ${err.message}`)
            })
    }
    static async validatePhoto(photoId, public_id, format) {
        return repo.validate({ photoId, public_id, format })
            .then((affectedRows) => {
                return affectedRows
            })
            .catch((err) => {
                throw new Error(`Got an error with the photo repository : ${err.message}`)
            })
    }
    static async deletePhoto(photoId) {
        return repo.delete(photoId)
            .then((affectedRows) => {
                return affectedRows
            })
            .catch((err) => {
                throw new Error(`Got an error with the photo repository : ${err.message}`)
            })
    }
    //TODO prévoir données de pagination 
    static async getUserPhotos(userId) {
        return repo.selectUserPhoto(userId)
            .then((photos) => {
                return photos
            })
            .catch((err) => {
                throw new Error(`Got an error with the photo repository : ${err.message}`)
            })
    }

}
module.exports = Photo
