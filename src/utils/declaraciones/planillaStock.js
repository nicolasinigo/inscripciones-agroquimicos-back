// crearPlanillaStockPdf.js
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");
const pool = require("../../config/db");

const crearPlanillaStockPdf = async (req, res) => {
  
  try {
    const { id_empresa } = req.params;
    if (!id_empresa) {
      return res.status(500).json({
        message:
        "Error al intentar generar la declaracion de toxicologica roja",
        error: "No se incluyo el id_empresa en los parametros",
      });
    }
    
    const consultaNombreEmpresa = `SELECT nombre_empresa FROM empresas
    WHERE id_empresa = ?`;
    
    const [respuestaNombreEmpresa] = await pool.query(consultaNombreEmpresa, [
      id_empresa,
    ]);
    
    
    if (respuestaNombreEmpresa.length === 0) {
      return res
        .status(404)
        .json({ message: "Este usuario no tiene empresas vinculados" });
    }

    const { nombre_empresa } = respuestaNombreEmpresa[0];

    const { datos } = req.body || []; // array de objetos

    console.log(req.body);
    

    // Ruta del logo (opcional)
    const logoPath = path.join(
      __dirname,
      "../../documents/imagen-planilla.png"
    );
    let logoDataUrl = "";

    if (fs.existsSync(logoPath)) {
      const logoBuffer = fs.readFileSync(logoPath);
      const ext = path.extname(logoPath).replace(".", "") || "png";
      const b64 = logoBuffer.toString("base64");
      logoDataUrl = `data:image/${ext};base64,${b64}`;
    }

    // Construir HTML simple y limpio
    const html = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Planilla Stock</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; font-size: 12px; margin: 24px; color:#111; }
          .header { display:flex; align-items:center; gap:16px; margin-bottom:12px; }
          .logo { width: 200px; height: auto; }
          .title { font-size:18px; font-weight:700; text-align:center; flex:1; }
          table { width:100%; border-collapse: collapse; margin-top:12px; }
          thead th { background:#f2f2f2; padding:8px; border:1px solid #ccc; text-align:center; font-weight:700; }
          tbody td { padding:8px; border:1px solid #ccc; vertical-align: middle; }
          .small { font-size:11px; color:#444; }
          .signature { margin-top: 24px; display:flex; justify-content:flex-end; gap:24px; }
          .sig-block { width:260px; line-height:1.6; text-align:left; }
          .sig-line { display:block; border-bottom:1px solid #000; margin-top:6px; width:100%; height:1px; }
        </style>
      </head>
      <body>
        <div class="header">
          ${
            logoDataUrl
              ? `<img class="logo" src="${logoDataUrl}" alt="logo" />`
              : ""
          }
          <div class="title">Planilla Stock</div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Marca Comercial</th>
              <th>Principio Activo</th>
              <th>Capacidad de Envases</th>
              <th>Formulación</th>
            </tr>
          </thead>
          <tbody>
            ${
              datos.length === 0
                ? `
              <tr><td class="small" colspan="4" style="text-align:center">No hay datos</td></tr>
            `
                : datos
                    .map(
                      (d) => `
              <tr>
                <td>${escapeHtml(String(d.marca_comercial ?? ""))}</td>
                <td>${escapeHtml(String(d.principio_activo ?? ""))}</td>
                <td>${escapeHtml(String(d.capacidad_envase ?? ""))}</td>
                <td>${escapeHtml(String(d.formulacion ?? ""))}</td>
              </tr>
            `
                    )
                    .join("")
            }
          </tbody>
        </table>

        <div class="signature">
          <div class="sig-block">
            Firma: <span class="sig-line"></span>
            <br>
            Aclaración: <span class="sig-line"></span>
            <br>
            Fecha: <span class="sig-line"></span>
          </div>
        </div>
      </body>
      </html>
    `;

    // Lanzar puppeteer (headless) y generar el PDF
    const browser = await puppeteer.launch({
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "20mm", bottom: "20mm", left: "16mm", right: "16mm" },
    });

    await browser.close();

    // Enviar PDF al cliente
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Planilla_Stock-${nombre_empresa}.pdf`
    );

    // 👇 Esta línea es clave
    res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");

    return res.send(pdfBuffer);
  } catch (err) {
    console.error("Error generar PDF:", err);
    return res.status(500).json({ message: "Error al generar el PDF" });
  }
};

// Helper para escapar HTML (evita inyección en el contenido)
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

module.exports = crearPlanillaStockPdf;
