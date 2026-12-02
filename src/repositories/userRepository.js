const { con } = require('../../config/pool.js')

exports.findUserByEmail = async (email) => {
    return con.promise().query("SELECT * FROM `user` WHERE email = ?", [email])
        .then(([rows, fields]) => {
            return rows[0]//objet avec tout l'user, ou undefined
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
/*Version plus moderne
exports.findUserByEmail = async (email) => {
    try {
      const [rows, fields] = await con.promise().query("SELECT * FROM `user` WHERE email = ?", [email]);
      return rows[0]; // objet avec tout l'utilisateur, ou undefined
    } catch (err) {
      throw new Error(`Got an error with the query to the DB : ${err.message}`);
    }
  };*/
exports.findUserById = async (id) => {
    return con.promise().query("SELECT * FROM `user` WHERE id = ?", [id])
        .then(([rows, fields]) => {
            return rows[0]//objet avec tout l'user, ou undefined
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.createNew = async ({ civility, firstname, lastname, profile, email, password }) => {
    return con
        .promise().query("INSERT INTO `user` (civility, firstname, lastname, profile, email, password, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW() )",
            [civility, firstname, lastname, profile, email, password])
        .then(([rows, fields]) => {
            return rows.insertId;
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.cleanUserTable = async (delay = 3600) => {
    return con
        .promise().query('DELETE FROM `user` WHERE confirmed_at IS NULL AND created_at < DATE_ADD(NOW(), INTERVAL - ? SECOND)', [delay])
        .then((results) => {
            return results[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.confirm = async (user_id) => {
    return con
        .promise().query('UPDATE `user` SET confirmed_at = NOW() WHERE id = ?', [user_id])
        .then((results) => {
            return results[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.areJwtInfoCorrect = async (jwtInfo) => {
    return con
        .promise().query("SELECT COUNT(*)>0 AS `user_exists` FROM `user` WHERE id = ? AND firstname = ? AND lastname = ? AND profile = ?",
            [jwtInfo.id, jwtInfo.firstname, jwtInfo.lastname, jwtInfo.profile])
        .then((result) => {
            if (result[0][0].user_exists !== 1) return false
            return true
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.updatePassword = async (user_id, password) => {
    return con
        .promise().query('UPDATE `user` SET password = ?, updated_at = NOW() WHERE id = ?', [password, user_id])
        .then((results) => {
            return results[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.updateEmail = async (user_id, email) => {
    return con
        .promise().query('UPDATE `user` SET email = ?, updated_at = NOW() WHERE id = ?', [email, user_id])
        .then((results) => {
            return results[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.update = async ({ id, civility, firstname, lastname }) => {
    return con
        .promise().query('UPDATE `user` SET civility=?, firstname=?, lastname=?, updated_at=NOW() WHERE id = ?',
            [civility, firstname, lastname, id])
        .then((result) => {
            //console.log('result(0).affectedRows', result[0].affectedRows)
            return result[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.delete = async (id) => {
    return con
        .promise().query('DELETE FROM `user` WHERE id = ?',
            [id])
        .then((result) => {
            //console.log('result(0).affectedRows', result[0].affectedRows)
            return result[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.blockUser = async (id) => {
    return con
        .promise().query('UPDATE `user` SET login_attempts = 0, last_attempt = NOW() WHERE id = ?',
            [id])
        .then((result) => {
            return result[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.updateAttemps = async (id) => {
    return con
        .promise().query('UPDATE `user` SET login_attempts = login_attempts + 1 WHERE id = ?',
            [id])
        .then((result) => {
            return result[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.reinitAttempts = async (id) => {
    return con
        .promise().query('UPDATE `user` SET login_attempts = 0 WHERE id = ?',
            [id])
        .then((result) => {
            return result[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
exports.getUsersOverview = async () => {
    const select = [
        "COUNT(*) AS total_rows",
        "SUM(CASE WHEN profile = 'client' THEN 1 ELSE 0 END) AS client_rows",
        "SUM(CASE WHEN confirmed_at IS NULL THEN 1 ELSE 0 END) AS unconfirmed_rows",
        "SUM(CASE WHEN created_at >= NOW() - INTERVAL 1 WEEK THEN 1 ELSE 0 END) AS created_last_week_rows"
    ]
    return con
        .promise().query(
            "SELECT " + select.join(', ') + " FROM `user`;",
        )
        .then((result) => {
            return result[0][0]
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}

exports.insertLogo = async (url, id) => {
    return con
        .promise().query('UPDATE `user` SET logo = ? WHERE id = ?',
            [url, id])
        .then((result) => {
            return result[0].affectedRows
        })
        .catch((err) => {
            throw new Error(`Got an error with the query to the DB : ${err.message}`)
        })
}
