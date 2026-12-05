const request = require('supertest');
const { createApp } = require('../../src/app');

describe('Métricas en formato Prometheus', () => {
  test('/metrics/prometheus expone contadores y gauges', async () => {
    const app = createApp();
    await request(app).post('/api/tareas').send({ titulo: 'Medir' });
    await request(app).post('/api/tareas').send({});
    const r = await request(app).get('/metrics/prometheus');

    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toContain('text/plain');
    expect(r.text).toContain('app_http_requests_total{status="201"} 1');
    expect(r.text).toContain('app_http_requests_total{status="400"} 1');
    expect(r.text).toContain('app_http_errors_total 0');
    expect(r.text).toContain('app_tasks_total 1');
    expect(r.text).toContain('app_http_request_duration_seconds_count');
    expect(r.text).toContain('app_uptime_seconds');
  });
});
