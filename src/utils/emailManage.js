exports.send = async (emailAdress, subject, text) => {
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: process.env.EMAIL_PORT == 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PW,
      },
    });
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: emailAdress,
      subject: subject,
      text: text,
    };
    const info = await transporter.sendMail(mailOptions)
    return info
}
