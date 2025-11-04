const conexion = require("../config/db")

const getExpediente =(req,res)=>{

    const {id_empresa}=req.params
    
    const consulta=`select 
        numero_expediente,
        codigo_expediente,
        letra,
        ano
    from expedientes 
    where id_empresa=?`

    conexion.query(consulta,[id_empresa],(error,result)=>{
        if(error) return res.status(500).json({message:"Error al buscar expediente en la base de datos"})

        if(result.length===0) return res.status(404).json({message:"Empresa no encontrada"})

        res.status(200).json(result)
    })
}

const getExpedientePago=(req,res)=>{

    const {id_empresa}=req.params

    const consulta =`select
        monto,
        estado_de_pago,
        fecha_emision,
        fecha_vencimiento 
    from expedientes
    where id_empresa=?`

    conexion.query(consulta,[id_empresa],(error,result)=>{
        if(error) return res.status(500).json({message:"Error al buscar el expediente en la base de datos"})

        if(result.length===0) return res.status(404).json({message:"expediente no encontrado"})

        res.status(200).json(result)
    })
}

const getExpedienteEstado=(req,res)=>{

    const {id_empresa}=req.params
    const {estado_de_pago}=req.body

    const consulta =`select
        monto,
        estado_de_pago,
        fecha_emision,
        fecha_vencimiento 
    from expedientes
    where id_empresa=? and estado_de_pago=?`

    conexion.query(consulta,[id_empresa,estado_de_pago],(error,result)=>{
        if(error) return res.status(500).json({message:"Error al buscar el expediente en la base de datos"})

        if(result.length===0) return res.status(404).json({message:"expediente no encontrado"})

        res.status(200).json(result)
    })
}

module.exports={
    getExpediente,
    getExpedientePago,
    getExpedienteEstado
}