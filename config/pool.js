//Au choix, connection ou pool pour acceder à la bdd, sachant que le pool ça déconne parfois.
exports.con = require('mysql2').createPool({
    host     : process.env.SQL_HOST || 'localhost',
    user     : process.env.SQL_USER || 'root',
    password : process.env.SQL_PASSWORD || '',
    port     : process.env.SQL_PORT || 3306,
    database : process.env.SQL_DBNAME,
    waitForConnections: true,
    connectionLimit: 1000,
    queueLimit: 10,
})

/*exports.connection = () => require('mysql2').createConnection({
    host     : process.env.SQL_HOST || 'localhost',
    user     : process.env.SQL_USER || 'root',
    database : process.env.SQL_DBNAME,
    password : process.env.SQL_PASSWORD || '',
    port     : process.env.SQL_PORT || 3306,
});*/
