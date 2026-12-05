const { createApp } = require('./app');
const { createDb } = require('./db');

const PORT = process.env.PORT || 3000;
const db = createDb(process.env.DB_PATH || './data/tareas.db');

const server = createApp({ db }).listen(PORT, () => {
  console.log(JSON.stringify({ nivel: 'info', mensaje: 'servidor_iniciado', puerto: Number(PORT) }));
});

// Apagado ordenado para que Docker detenga el contenedor sin cortar solicitudes.
process.on('SIGTERM', () => {
  server.close(() => {
    db.close();
    process.exit(0);
  });
});
