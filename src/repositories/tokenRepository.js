const { con } = require('../../config/pool.js')
exports.saveToken = async (user_id, token, purpose, email, delay = 3600) => {
    return con.promise()
        .query("INSERT INTO `verification_token` (user_id, new_email, token, purpose, created_at, expires_at) VALUES ( ?, ?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL ? SECOND) )",
            [user_id, email, token, purpose, delay])
        .then(([rows, fields]) => {
            return rows.insertId;
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.cleanTokenTable = async () => {
    return con.promise()
        .query('DELETE FROM `verification_token` WHERE expires_at < NOW()')
        .then((results) => {
            return results[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.checkToken = async (user_id, token, purpose) => {
    return con.promise()
        .query("SELECT id, expires_at>NOW() AS 'valid', new_email, token FROM `verification_token` WHERE user_id = ? AND token = ? AND purpose = ? ",
            [user_id, token, purpose])
        .then((result) => {
            if (result[0].length > 0) {
                return result[0][0]
            }
            return { id: null, valid: false, new_email: null, token: null }
        })
        .catch((err) => { throw new Error(`Got an error with the query to the DB : ${err.message}`) })
}
exports.checkUserGotToken = async (user_id, purpose) => {
    return con.promise()
        .query("SELECT id, expires_at>NOW() AS 'valid' FROM `verification_token` WHERE user_id = ? AND purpose = ? ",
            [user_id, purpose])
        .then((result) => {
            if (result[0].length > 0) {
                return result[0][0]
            }
            return { id: null, valid: false }
        })
        .catch((err) => { throw new Error(`Got an error with the query to the DB : ${err.message}`) })
}
exports.deleteToken = async (token_id) => {
    return con.promise()
        .query('DELETE FROM `verification_token` WHERE id = ?', [token_id])
        .then((result) => {
            return
        })
}
