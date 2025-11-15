const nodemailer = require("nodemailer");
const { errorMonitor } = require("nodemailer/lib/xoauth2");

//Prepara la conexion del mail que va a enviar los correos
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 587 || 465,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

//Funcion con formato que envia el mail de recuperacion de contraseña
const enviarMailRecuperacion = async (mail, link) => {
  //Formato html del cuerpo del correo
  const htmlTemplate = `
    <div style="font-family: Arial, sans-serif; background-color: #f7f7f7; padding: 30px;">
      <div style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 10px; padding: 30px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
        
        <h2 style="color: #2e7d32; text-align: center;">Recuperación de contraseña</h2>
        
        <p style="font-size: 16px; color: #333;">
          Estimado/a usuario,<br><br>
          Hemos recibido una solicitud para restablecer su contraseña. 
          Si usted realizó esta solicitud, puede establecer una nueva contraseña haciendo clic en el siguiente botón:
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${link}" 
             style="background-color: #2e7d32; color: #ffffff; text-decoration: none; padding: 12px 25px; border-radius: 6px; display: inline-block; font-weight: bold;">
            Restablecer contraseña
          </a>
        </div>

        <p style="font-size: 14px; color: #555;">
          Si usted no solicitó un cambio de contraseña, puede ignorar este correo y su cuenta permanecerá segura.
        </p>

        <hr style="margin: 40px 0; border: none; border-top: 1px solid #ddd;">

        <p style="font-size: 12px; color: #777; text-align: center; line-height: 1.5;">
          Oficina Agroquímicos<br>
          Dirección de Agricultura<br>
          Córdoba 1035. San Miguel de Tucumán
        </p>
      </div>
    </div>
  `;

  try {
    //Envia el mail con el transporter ya definido, y define asunto
    return transporter.sendMail({
      from: `"Oficina Agroquímicos" <${process.env.SMTP_USER}>`,
      to: mail,
      subject: "Recuperación de contraseña",
      html: htmlTemplate,
    });
    
  } catch (error) {
    console.log("Error");
    
    console.log(error);
  }
};

module.exports = enviarMailRecuperacion;
