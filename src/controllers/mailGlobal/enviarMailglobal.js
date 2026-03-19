// controllers/contactController.js
const { sendMail } = require("../../service/emailService");
const db = require("../../config/db");

// Controller para enviar un mail global a todos los usuarios registrados
const enviarMailGlobal = async (req, res) => {
    try {
        const { asunto, mensaje } = req.body;

        // Obtener todos los correos de los usuarios registrados
        const consultaMails = `
        select e.email_empresa, a.email_asesor from asesor_empresa ae 
        join empresas e on e.id_empresa=ae.id_empresa
        join asesores a on a.id_asesor=ae.id_asesor;`;

        const [rows] = await db.query(consultaMails);

        // Extraer los correos en un array
        const destinatarios = [
            ...new Set(
                rows.flatMap(row => [
                    row.email_empresa,
                    row.email_asesor
                ]).filter(Boolean)
            )
        ];
        // Enviar el mail a cada destinatario
        const subject = `Mail Global: ${asunto}`;
        const htmlTemplate = `
      <div style="font-family: Arial, sans-serif; background-color: #f7f7f7; padding: 30px;">
        <div style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 10px; padding: 30px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
            <h2 style="color: #2e7d32; text-align: center;">${asunto}</h2>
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
            await Promise.all(
                destinatarios.map(destinatario =>
                    sendMail({
                        to: destinatario,
                        subject,
                        html: htmlTemplate
                    })
                )
            );

            return res.status(200).json({
                message: "Mail global enviado correctamente a todos los usuarios."
            });
        } catch (mailError) {
            console.error("Error enviando mail global:", mailError);
            return res.status(500).json({
                message: "Error al enviar el mail global."
            });
        }
    } catch (error) {
        console.error("Error en el controlador enviarMailGlobal:", error);
        return res.status(500).json({
            message: "Error al procesar la solicitud."
        });
    }
};

module.exports = {
    enviarMailGlobal
};