const dotenv = require("dotenv")
const app = require("./app")
const connection = require("./src/config/DB");

dotenv.config();

app.get("/",(req,res)=>{
    res.send("Back funcionando")
});

const PORT = process.env.PORT || 8000;

connection.connect((err)=>{
     if (err) throw err
     console.log("conectado a mi DB")
});



app.listen(PORT,(err)=>{
    if(err) throw err
    console.log("escuchando en el puerto " + PORT);
});