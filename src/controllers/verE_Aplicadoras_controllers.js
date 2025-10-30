const connection = require("../config/DB");
const { validationResult, param } = require("express-validator");



//consulta para traer todas las empresas aplicadoras


const AllempresasAplicadoras = (req,res) =>{

   consulta = `SELECT * FROM empresas WHERE tipo_empresa = 'aplicadora'`;

   connection.query(consulta ,(err, result)=>{

    if(err){
        console.error("error al obtener las empresas aplicadoras" ,err)
    }

    if(result.length===0){
        res.status(404).send({message:"No tiene nada en empresas aplicadoras"})
    }
    else{
        res.json(result)
    }

   })


}


// consulta para traer todas las empresas aplicadoras con la autorizacion del año actual

const getAplicadorasAutorizadasEsteAnio =(req, res) =>{

    consulta= `SELECT 
    e.id_empresa,
    e.nombre_empresa,
    e.telefono_empresa,
    e.tipo_maquinaria,
    e.tipo_empresa,
    e.subtipo_empresa,
    e.cuit_empresa,
    a.id_autorizacion,
    a.tipo_tramite,
    a.fecha_creacion_autorizacion,
    s.nombre_y_apellido_asesor
  FROM empresas e
  INNER JOIN autorizaciones a ON e.id_empresa = a.id_empresa
   INNER JOIN asesores s ON a.id_asesor = s.id_asesor
   WHERE YEAR(a.fecha_creacion_autorizacion) = YEAR(CURDATE())
  AND e.tipo_empresa = 'aplicadora'
  ORDER BY e.nombre_empresa;`


  connection.query(consulta, (err,result)=>{

    if(err){
        console.error("error en aplicadoras registradas en el año actual")
    }

    if(result.length===0){
        res.status(404).send({message:"No trae nada en aplicadoras autorizadas del año actual"})
    }
    else{
        res.json(result)
    }

  })

}

// consulta de empresas aplicadoras registradas y que no cuenten
//  con una autorización cuya fecha de creación no sea del reciente año

const getAplicadorasAutorizadasaniosanteriores = (req,res)=>{

  consulta=`SELECT 
  e.id_empresa,
  e.nombre_empresa,
  e.telefono_empresa,
  e.tipo_empresa,
  e.subtipo_empresa,
  e.cuit_empresa,
  e.tipo_maquinaria,
  FROM empresas e
  WHERE 
  e.tipo_empresa = 'aplicadora'
  AND NOT EXISTS (
    SELECT 1
    FROM autorizaciones a
    WHERE a.id_empresa = e.id_empresa
      AND YEAR(a.fecha_creacion_autorizacion) = YEAR(CURDATE())
  )
  ORDER BY e.nombre_empresa;`

  connection.query(consulta, (err,result)=>{

     if(err){
        console.error("Error en empresas aplicadoras de años anteriores")
     }
     
     if(result.length===0){
        res.status(404).send({message:"No trae nada en empresas aplicadoras de años anteriores"})
     }

     else{
        res.json(result)
     }


  })

}

// consulta de  cada empresa aplicadora, con sus asesores,
//  ver los documentos vinculados a la autorización más reciente,
//  ver autorizaciones anteriores vinculadas al usuario, 
// ver expedientes vinculados a empresas.

const getInfoEmpresaAplicadoras =(req, res)=>{

  // para validar que llege un id, usando express_validator



  const id_empresa= req.params.id;
  
  const consulta = 
   ` SELECT 
   e.id_empresa,
   e.nombre_empresa,
   e.telefono_empresa,
   e.tipo_empresa,
   e.subtipo_empresa,
   e.cuit_empresa,
   e.localidad_empresa,
   e.email_empresa,
   FROM empresas e
   WHERE 
   e.tipo_empresa = 'aplicadora'
   AND NOT EXISTS (
    SELECT 1
    FROM autorizaciones a
    WHERE a.id_empresa = e.id_empresa
      AND YEAR(a.fecha_creacion_autorizacion) = YEAR(CURDATE())
  )
     ORDER BY e.nombre_empresa;` ; 


 connection.query(consulta, [id_empresa],(err,result)=>{

  if (err) {
            console.error("Error en trae la empresa aplicadoras", err);
            return res.status(500).send({
                message: "error en la base de datos de empresa aplicadoras ",
            });
        }
        if (result.length === 0) {
            res
                .status(404)
                .send({ message: "No trae nada empresas aplicadoras" });
        } else {
            res.json(result);
        }

 })




}






module.exports={AllempresasAplicadoras, getAplicadorasAutorizadasEsteAnio,getAplicadorasAutorizadasaniosanteriores,getInfoEmpresaAplicadoras}