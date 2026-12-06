
// Lista de tareas con SQLite, métricas y registro de solicitudes.
const express = require('express');
const path = require('path');
const fs = require('fs');
const { createDb } = require('./db');
const { validarTitulo, parsearId } = require('./validators');

const RUTAS_SIN_LOG = new Set(['/health', '/metrics', '/metrics/prometheus']);

const aDto = (fila) => ({
    id: fila.id,
    titulo: fila.titulo,
    completada: Boolean(fila.completada),
    creadaEn: fila.creada_en,
});

function createApp({ db = createDb(':memory:') } = {}) {
    const app = express();

    app.use(express.json({ limit: '10kb' }));
    app.use(express.static(path.join(__dirname, '..', 'public')));

    // Preparar archivo de registros cuando se configure LOG_FILE.
    const logFile = process.env.LOG_FILE;

    if (logFile) {
        fs.mkdirSync(path.dirname(logFile), { recursive: true });
    }

    const escribirLog = (registro) => {
        const linea = JSON.stringify(registro);

        console.log(linea);

        if (logFile) {
            try {
                fs.appendFileSync(logFile, `${linea}\n`, 'utf8');
            } catch (error) {
                console.error(JSON.stringify({
                    nivel: 'error',
                    mensaje: 'No se pudo escribir el archivo de logs',
                    detalle: error.message,
                }));
            }
        }
    };

    const sql = {
        listar: db.prepare('SELECT * FROM tareas ORDER BY id'),
        obtener: db.prepare('SELECT * FROM tareas WHERE id = ?'),
        insertar: db.prepare('INSERT INTO tareas (titulo) VALUES (?)'),
        actualizar: db.prepare(
            'UPDATE tareas SET titulo = ?, completada = ? WHERE id = ?'
        ),
        borrar: db.prepare('DELETE FROM tareas WHERE id = ?'),
        contar: db.prepare('SELECT COUNT(*) AS total FROM tareas'),
    };

    const metricas = {
        solicitudes: 0,
        errores: 0,
        inicio: Date.now(),
        porEstado: {},
        duracionTotalSeg: 0,
        duracionCuenta: 0,
    };

    // Registrar solicitudes HTTP.
    app.use((req, res, next) => {
        metricas.solicitudes++;
        const t0 = process.hrtime.bigint();

        res.on('finish', () => {
            const ms = Number(process.hrtime.bigint() - t0) / 1e6;
            const estado = res.statusCode;

            if (estado >= 500) {
                metricas.errores++;
            }

            metricas.porEstado[estado] =
                (metricas.porEstado[estado] || 0) + 1;

            metricas.duracionTotalSeg += ms / 1000;
            metricas.duracionCuenta++;

            if (
                process.env.NODE_ENV !== 'test' &&
                !RUTAS_SIN_LOG.has(req.path)
            ) {
                escribirLog({
                    nivel: estado >= 500 ? 'error' : 'info',
                    metodo: req.method,
                    ruta: req.path,
                    estado,
                    ms: Math.round(ms * 100) / 100,
                });
            }
        });

        next();
    });

    app.get('/health', (_req, res) => {
        res.json({ estado: 'ok' });
    });

    const segundosActivo = () =>
        Math.round((Date.now() - metricas.inicio) / 1000);

    const totalTareas = () => sql.contar.get().total;

    app.get('/metrics', (_req, res) => {
        res.json({
            solicitudes: metricas.solicitudes,
            errores: metricas.errores,
            tareas: totalTareas(),
            segundosActivo: segundosActivo(),
        });
    });

    // Métricas en formato Prometheus.
    app.get('/metrics/prometheus', (_req, res) => {
        const lineas = [
            '# HELP app_http_requests_total Solicitudes HTTP atendidas, por código de estado',
            '# TYPE app_http_requests_total counter',
            ...Object.entries(metricas.porEstado).map(
                ([estado, n]) =>
                    `app_http_requests_total{status="${estado}"} ${n}`
            ),
            '# HELP app_http_errors_total Respuestas 5xx',
            '# TYPE app_http_errors_total counter',
            `app_http_errors_total ${metricas.errores}`,
            '# HELP app_http_request_duration_seconds Duración de las solicitudes',
            '# TYPE app_http_request_duration_seconds summary',
            `app_http_request_duration_seconds_sum ${metricas.duracionTotalSeg}`,
            `app_http_request_duration_seconds_count ${metricas.duracionCuenta}`,
            '# HELP app_tasks_total Tareas guardadas',
            '# TYPE app_tasks_total gauge',
            `app_tasks_total ${totalTareas()}`,
            '# HELP app_uptime_seconds Segundos desde que arrancó la app',
            '# TYPE app_uptime_seconds gauge',
            `app_uptime_seconds ${segundosActivo()}`,
            '',
        ];

        res.type('text/plain; version=0.0.4').send(lineas.join('\n'));
    });

    // Consultar tareas.
    app.get('/api/tareas', (_req, res) => {
        res.json(sql.listar.all().map(aDto));
    });

    // Crear tarea.
    app.post('/api/tareas', (req, res) => {
        const r = validarTitulo(req.body && req.body.titulo);

        if (!r.valido) {
            return res.status(400).json({ error: r.error });
        }

        const info = sql.insertar.run(r.valor);

        return res
            .status(201)
            .json(aDto(sql.obtener.get(info.lastInsertRowid)));
    });

    // Actualizar o alternar estado de una tarea.
    app.patch('/api/tareas/:id', (req, res) => {
        const id = parsearId(req.params.id);

        if (!id) {
            return res.status(400).json({ error: 'Id inválido' });
        }

        const tarea = sql.obtener.get(id);

        if (!tarea) {
            return res.status(404).json({
                error: 'Tarea no encontrada',
            });
        }

        const cuerpo = req.body || {};
        let titulo = tarea.titulo;

        if (cuerpo.titulo !== undefined) {
            const r = validarTitulo(cuerpo.titulo);

            if (!r.valido) {
                return res.status(400).json({ error: r.error });
            }

            titulo = r.valor;
        }

        const completada =
            typeof cuerpo.completada === 'boolean'
                ? cuerpo.completada
                : !tarea.completada;

        sql.actualizar.run(titulo, Number(completada), id);

        return res.json(aDto(sql.obtener.get(id)));
    });

    // Eliminar tarea.
    app.delete('/api/tareas/:id', (req, res) => {
        const id = parsearId(req.params.id);

        if (!id) {
            return res.status(400).json({ error: 'Id inválido' });
        }

        const info = sql.borrar.run(id);

        if (info.changes === 0) {
            return res.status(404).json({
                error: 'Tarea no encontrada',
            });
        }

        return res.status(204).end();
    });

    app.use('/api', (_req, res) => {
        res.status(404).json({ error: 'Ruta no encontrada' });
    });

    // Manejo de errores.
    app.use((err, _req, res, _next) => {
        if (err.type === 'entity.parse.failed') {
            return res.status(400).json({ error: 'JSON inválido' });
        }

        escribirLog({
            nivel: 'error',
            mensaje: err.message,
        });

        return res.status(500).json({
            error: 'Error interno del servidor',
        });
    });

    return app;
}

module.exports = { createApp };
