// controllers/contactController.js
const { sendMail } = require("../../service/emailService");
const db = require("../../config/db");

// Controlador para manejar el envío de consultas desde el formulario de contacto
const enviarConsulta = async (req, res) => {

  try {
    const { nombre, email, asunto, mensaje } = req.body.formData;

    // Destinatario: tu propio correo
    const to = process.env.SMTP_USER || process.env.sMTP_USER;
    const subject = `Consulta: ${asunto}`;

    // MISMO ESTILO QUE EL EMAIL DE RECUPERACIÓN
    const htmlTemplate = `
      <div style="font-family: Arial, sans-serif; background-color: #f7f7f7; padding: 30px;">
        <div style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 10px; padding: 30px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
          
          <h2 style="color: #2e7d32; text-align: center;">Nueva consulta</h2>

          <p style="font-size: 16px; color: #333;">
            Has recibido una nueva consulta desde el formulario de contacto.
          </p>

          <p style="font-size: 15px; color: #333; margin-top: 20px;">
            <strong>Nombre:</strong> ${nombre}<br/>
            <strong>Email:</strong> ${email}<br/>
            <strong>Asunto:</strong> ${asunto}
          </p>

          <div style="margin: 25px 0; padding: 15px; background: #f1f8e9; border-left: 4px solid #2e7d32; border-radius: 5px;">
            <p style="font-size: 15px; color: #333; white-space: pre-wrap;">${mensaje}</p>
          </div>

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
      await sendMail({ to, subject, html: htmlTemplate });

      return res
        .status(200)
        .json({ message: "Consulta enviada correctamente." });
    } catch (mailError) {
      console.error("Error enviando consulta:", mailError);
      return res.status(500).json({ message: "Error al enviar la consulta." });
    }
  } catch (error) {
    console.error("Error en enviarConsulta:", error);
    return res.status(500).json({ message: "Error del servidor." });
  }
};

const enviarNotificacionExpediente = async (req, res) => {
  // Lógica para enviar notificación de expediente
  try {
    const { nombre,NExpediente,id_empresa } = req.body;

    const consultaEmpresa = `
      SELECT email_empresa FROM empresas WHERE id_empresa = ?
    `;
    const [rowsEmpresa] = await db.query(consultaEmpresa, [id_empresa]);
    console.log("Email de la empresa:", rowsEmpresa);
    const emailContacto = rowsEmpresa.length > 0 ? rowsEmpresa[0].email_empresa : null;

    if (!emailContacto) {
      return res.status(404).json({ message: "No se encontró el email de la empresa." });
    }

    // Destinatario: tu propio correo
    const to = "ninigo93@gmail.com"; //emailContacto;
    const subject = `Notificarse por expediente N°: ${NExpediente}`;

    // MISMO ESTILO QUE EL EMAIL DE RECUPERACIÓN
    const htmlTemplate = `
      <div style="font-family: Arial, sans-serif; background-color: #f7f7f7; padding: 30px;">
        <div style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 10px; padding: 30px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
          
          <h2 style="color: #2e7d32; text-align: center;">Buenos dias!!</h2>

          <p style="font-size: 16px; color: #333;">
            Se le notifica que se necesita su presencia en la oficina de agroquimicos por el expediente N°: ${NExpediente}, dirigido a la empresa ${nombre}.
            Horario de atencion de lunes a viernes de 8:00 a 13:00 hs.
            Por favor, acercarse a la brevedad posible. Saludos.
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
      await sendMail({ to, subject, html: htmlTemplate });

      return res
        .status(200)
        .json({ message: "Consulta enviada correctamente." });
    } catch (mailError) {
      console.error("Error enviando consulta:", mailError);
      return res.status(500).json({ message: "Error al enviar la consulta." });
    }
  } catch (error) {
    console.error("Error en enviarNotificacionExpediente:", error);
    return res.status(500).json({ message: "Error del servidor." });
  }
}

module.exports = {
  enviarConsulta,
  enviarNotificacionExpediente,
};
