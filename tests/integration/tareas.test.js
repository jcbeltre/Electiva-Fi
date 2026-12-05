const fs = require('fs');
const os = require('os');
const path = require('path');
const request = require('supertest');
const { createApp } = require('../../src/app');
const { createDb } = require('../../src/db');

describe('API de tareas (integración con SQLite)', () => {
  let db;
  let app;

  beforeEach(() => {
    db = createDb(':memory:');
    app = createApp({ db });
  });

  afterEach(() => db.close());

  test('la lista está vacía al inicio', async () => {
    const r = await request(app).get('/api/tareas');
    expect(r.status).toBe(200);
    expect(r.body).toEqual([]);
  });

  test('crea una tarea y aparece en la lista', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Montar el pipeline' });
    const r = await request(app).get('/api/tareas');
    expect(r.body).toHaveLength(1);
    expect(r.body[0]).toMatchObject({ titulo: 'Montar el pipeline', completada: false });
  });

  test('rechaza títulos demasiado largos', async () => {
    const r = await request(app).post('/api/tareas').send({ titulo: 'x'.repeat(121) });
    expect(r.status).toBe(400);
  });

  test('rechaza JSON mal formado', async () => {
    const r = await request(app)
      .post('/api/tareas')
      .set('Content-Type', 'application/json')
      .send('{"titulo": ');
    expect(r.status).toBe(400);
  });

  test('PATCH con cuerpo fija "completada" explícitamente', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'A' });
    const r = await request(app).patch('/api/tareas/1').send({ completada: true });
    expect(r.body.completada).toBe(true);
    const r2 = await request(app).patch('/api/tareas/1').send({ completada: true });
    expect(r2.body.completada).toBe(true);
  });

  test('PATCH sin cuerpo alterna "completada"', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'A' });
    await request(app).patch('/api/tareas/1');
    const r = await request(app).patch('/api/tareas/1');
    expect(r.body.completada).toBe(false);
  });

  test('PATCH edita el título y valida el nuevo valor', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Viejo' });
    const ok = await request(app).patch('/api/tareas/1').send({ titulo: 'Nuevo' });
    expect(ok.body.titulo).toBe('Nuevo');
    const mal = await request(app).patch('/api/tareas/1').send({ titulo: '   ' });
    expect(mal.status).toBe(400);
  });

  test('PATCH con id inválido devuelve 400', async () => {
    const r = await request(app).patch('/api/tareas/abc');
    expect(r.status).toBe(400);
  });

  test('DELETE elimina una tarea y luego devuelve 404', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Borrar' });
    expect((await request(app).delete('/api/tareas/1')).status).toBe(204);
    expect((await request(app).delete('/api/tareas/1')).status).toBe(404);
    expect((await request(app).get('/api/tareas')).body).toEqual([]);
  });

  test('DELETE con id inválido devuelve 400', async () => {
    expect((await request(app).delete('/api/tareas/0')).status).toBe(400);
  });

  test('una ruta /api desconocida devuelve 404 en JSON', async () => {
    const r = await request(app).get('/api/nada');
    expect(r.status).toBe(404);
    expect(r.body.error).toBeDefined();
  });
});

describe('Persistencia en archivo', () => {
  test('los datos sobreviven al reabrir la base de datos', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tareas-'));
    const archivo = path.join(dir, 'tareas.db');

    const db1 = createDb(archivo);
    await request(createApp({ db: db1 })).post('/api/tareas').send({ titulo: 'Persistente' });
    db1.close();

    const db2 = createDb(archivo);
    const r = await request(createApp({ db: db2 })).get('/api/tareas');
    expect(r.body).toHaveLength(1);
    expect(r.body[0].titulo).toBe('Persistente');
    db2.close();

    fs.rmSync(dir, { recursive: true, force: true });
  });
});
