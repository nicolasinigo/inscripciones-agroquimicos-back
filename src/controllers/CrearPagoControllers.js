const conexion = require("../config/db")

const crearPago = async (req, res) => {
    const {id_usuario,metodo_pago,fecha_vencimiento_pago} = req.body;

    try {

        const consulta= `insert into pagos (id_usuario,metodo_pago,fecha_vencimiento_pago) values (?,?,?)`;
        
        const response= await conexion.query(consulta, [id_usuario,metodo_pago,fecha_vencimiento_pago]);

        if(response.affectedRows===0){
            return res.status(400).json({error:"No se pudo crear el pago"});
        }

        res.status(201).json({ message: "Pago creado exitosamente" });
       
    } catch (error) {
        console.error("Error al crear el pago:", error);
        res.status(500).json({ error: "Error al crear el pago" });
    }
}

module.exports = {crearPago};