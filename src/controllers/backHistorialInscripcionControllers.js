const conexion = require("../config/db")

const getHistorialEmpresa =(req,res)=>{

    const {id_usuarioEmpresa}=req.params

    const consulta =`select 
        au.fecha_creacion_autorizacion, 
        d.link_documento from usuarios u
    join empresas e on e.id_usuario=u.id_usuario
    join autorizaciones au on au.id_empresa=e.id_empresa
    join documentos d on d.id_autorizacion=au.id_autorizacion
    where u.id_usuario=?;`

    conexion.query(consulta,[id_usuarioEmpresa],(error,results)=>{
        if(error) return res.status(500).json({message:"Error al traer el historial"})

        if(results.length===0) return res.status(404).json({message:"usuario no encontrado"})

        res.status(200).json(results)
    })
}

const getHistorialAsesores =(req,res)=>{

    const {id_usuarioAsesor}=req.params

    const consulta =`select 
        au.fecha_creacion_autorizacion, 
        d.link_documento from usuarios u
    join asesores a on a.id_usuario=u.id_usuario
    join autorizaciones au on au.id_asesor=a.id_asesor
    join documentos d on d.id_autorizacion=au.id_autorizacion
    where u.id_usuario=?;`

    conexion.query(consulta,[id_usuarioAsesor],(error,results)=>{
        if(error) return res.status(500).json({message:"Error al traer el historial"})

        if(results.length===0) return res.status(404).json({message:"usuario no encontrado"})

        res.status(200).json(results)
    })
}

module.exports={
    getHistorialEmpresa,
    getHistorialAsesores
}