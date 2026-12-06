# MANUAL DE OPERACIONES
## Proyecto Electiva-Fi – Introducción a DevOps

## 1. Introducción

Este manual describe los procedimientos necesarios para ejecutar, administrar, supervisar y solucionar problemas de la aplicación Electiva-Fi.

La aplicación utiliza Node.js, Express, SQLite y Docker para proporcionar un entorno de ejecución controlado y reproducible.

Además, incorpora herramientas de monitoreo y observabilidad como Prometheus, Grafana, Loki y Promtail, junto con procesos de integración continua, publicación de imágenes y análisis de seguridad mediante GitHub Actions y CodeQL.

## 2. Requisitos del sistema

Para operar el proyecto se necesitan:

- Windows 10 o superior.
- Docker Desktop instalado y ejecutándose.
- Git.
- Acceso al repositorio de GitHub.
- PowerShell o una terminal compatible.
- Conexión a Internet para descargar imágenes y dependencias.

## 3. Iniciar la aplicación

Abrir PowerShell en la carpeta principal del proyecto.

Ejecutar:

```bash
docker compose up -d --build
```

Este comando construye la imagen Docker y levanta los servicios definidos en Docker Compose.

Para iniciar los servicios sin reconstruir la imagen:

```bash
docker compose up -d
```

## 4. Verificar el funcionamiento

Para comprobar que los contenedores están ejecutándose:

```bash
docker compose ps
```

El servicio principal debe aparecer activo y saludable (healthy).

La aplicación utiliza el puerto 3000.

Dirección local:

http://localhost:3000

## 5. Supervisión del estado de la aplicación

La aplicación dispone de un endpoint de salud:

```text
http://localhost:3000/health
```

Para consultarlo desde PowerShell:

```powershell
Invoke-RestMethod http://localhost:3000/health
```

Este endpoint permite comprobar el estado operativo del servicio.

## 6. Consulta de métricas

La aplicación proporciona información de monitoreo mediante dos endpoints.

### 6.1. Métricas generales

```powershell
Invoke-RestMethod http://localhost:3000/metrics
```

### 6.2. Métricas Prometheus

```text
http://localhost:3000/metrics/prometheus
```

Este endpoint expone métricas en formato compatible con Prometheus, incluyendo:

- Total de solicitudes HTTP.
- Total de errores HTTP.
- Duración de las solicitudes.
- Cantidad de tareas.
- Tiempo de actividad de la aplicación.

## 7. Monitoreo con Prometheus

Prometheus recopila periódicamente las métricas expuestas por la aplicación.

Dirección local:

http://localhost:9090

Para comprobar que la aplicación está siendo monitoreada:

1. Abrir Prometheus.
2. Acceder a la sección Graph.
3. Consultar la métrica:

```promql
up{job="electiva-fi"}
```

Un resultado de 1 indica que Prometheus puede comunicarse correctamente con la aplicación.

Otras consultas útiles:

```promql
app_tasks_total
```

```promql
sum(app_http_requests_total)
```

```promql
app_http_errors_total
```

## 8. Visualización con Grafana

Grafana permite visualizar las métricas recopiladas por Prometheus mediante paneles.

Dirección local:

http://localhost:3001

El proyecto cuenta con un dashboard denominado:

**Monitoreo DevOps - Electiva-Fi**

Este dashboard presenta indicadores como:

- Total de tareas.
- Total de solicitudes HTTP.
- Total de errores HTTP.
- Tiempo de actividad de la aplicación.

Los paneles permiten observar el comportamiento del sistema de manera visual.

## 9. Centralización de registros con Loki y Promtail

El proyecto utiliza Loki para almacenar y consultar registros, mientras que Promtail se encarga de recopilar los archivos de logs y enviarlos a Loki.

### 9.1. Ubicación de los registros

Los registros de la aplicación se almacenan en:

```text
./logs/app.log
```

Dentro del contenedor, la ruta configurada es:

```text
/var/log/electiva-fi/app.log
```

### 9.2. Consultar los registros desde Grafana

1. Abrir Grafana.
2. Entrar en Explore.
3. Seleccionar