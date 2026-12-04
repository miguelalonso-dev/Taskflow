// Carga las variables del archivo .env dentro de process.env
require('dotenv').config();

// Si falta el puerto, el servidor se niega a arrancar
if (!process.env.PORT) {
  throw new Error('El puerto no está definido');
}

// Exportamos la configuración ya comprobada
module.exports = {
  port: Number(process.env.PORT),
};