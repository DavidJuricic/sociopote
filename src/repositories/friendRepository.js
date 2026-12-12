const { con } = require('../../config/pool.js')

exports.createNew = async ({ userId, legend }) => {
    
    return con
        .promise().query("INSERT INTO `photo` (user_id, legend, status, created_at) VALUES (?, ?, 'pending', NOW() )",
            [userId, legend])
        .then(([rows, fields]) => {
            return rows.insertId;
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.validate = async ({ photoId, public_id, format }) => {
    return con
        .promise().query("UPDATE `photo` SET status = 'validated', public_id = ?, format = ? WHERE id = ?",
            [public_id, format, photoId])
        .then((result) => {
            return result[0].affectedRows;
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}

exports.delete = async ({ photoId }) => {
    return con
        .promise().query("DELETE FROM `photo` WHERE id = ?",
            [photoId])
        .then((result) => {
            return result[0].affectedRows;
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.selectUserFriends = async (userId) => {
    return con.promise().query("SELECT * FROM `friend` WHERE user_id = ?", [userId])
        .then(([rows, fields]) => {
            return rows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.selectUsers = async (firstname, lastname) => {

    //TODO perfectionner la recherche pour récupérer plus de personnes si la première requete ne donne rien
console.log("firstname, lastname", firstname," / ", lastname)
    return con.promise().query("SELECT * FROM `user` WHERE firstname = ? AND lastname = ?", [firstname, lastname])
        .then(([rows, fields]) => {
            console.log("rows  ",rows)
            return rows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}


