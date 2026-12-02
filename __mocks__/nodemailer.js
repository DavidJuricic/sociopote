//issue de la doc pourrie de Nodemailer-mock
const { getMockFor } = require('../node_modules/nodemailer-mock/dist/nodemailer-mock');
const nodemailer = require('nodemailer');
module.exports = getMockFor(nodemailer);
