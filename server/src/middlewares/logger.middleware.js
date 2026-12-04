// Middleware de auditoría: registra cada petición HTTP y lo que tardó
const logger = (req, res, next) => {
  const inicio = performance.now();

  // 'finish' se dispara cuando la respuesta ya se ha enviado
  res.on('finish', () => {
    const duracion = performance.now() - inicio;
    console.log(`[${req.method}] ${req.originalUrl} - Estado: ${res.statusCode} (${duracion.toFixed(2)}ms)`);
  });

  next(); // ceder el control; si se olvida, la petición se queda colgada
};

module.exports = logger;