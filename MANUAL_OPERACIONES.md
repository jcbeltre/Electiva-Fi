# MANUAL DE OPERACIONES
## Proyecto Electiva-Fi – Introducción a DevOps

## 1. Introducción

Este manual describe los procedimientos necesarios para ejecutar, administrar, supervisar y solucionar problemas de la aplicación Electiva-Fi.

La aplicación utiliza Node.js, Express, SQLite y Docker para proporcionar un entorno de ejecución controlado y reproducible.

## 2. Requisitos del sistema

Para operar el proyecto se necesitan:

- Windows 10 o superior.
- Docker Desktop instalado y ejecutándose.
- Git.
- Acceso al repositorio de GitHub.
- PowerShell o una terminal compatible.

## 3. Iniciar la aplicación

Abrir PowerShell en la carpeta principal del proyecto.

Ejecutar:

```bash
docker compose up -d --build
```

Este comando construye la imagen Docker y levanta los servicios definidos en Docker Compose.

## 4. Verificar el funcionamiento

Para comprobar que el contenedor está ejecutándose:

```bash
docker compose ps
```

El servicio principal debe aparecer como activo y saludable (healthy).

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

La aplicación proporciona información de monitoreo mediante:

### Métricas generales

```powershell
Invoke-RestMethod http://localhost:3000/metrics
```

### Métricas Prometheus

```text
http://localhost:3000/metrics/prometheus
```

Estas rutas permiten consultar información sobre el comportamiento de la aplicación.

## 7. Consulta de registros (Logs)

Para consultar los últimos registros del servicio:

```bash
docker compose logs --tail=100 app
```

Para mantener una visualización continua:

```bash
docker compose logs -f app
```

Los registros permiten identificar errores durante la ejecución y facilitar el diagnóstico de problemas.

## 8. Administración de contenedores

### Consultar contenedores

```bash
docker ps
```

### Detener la aplicación

```bash
docker compose stop
```

### Reiniciar la aplicación

```bash
docker compose restart
```

### Levantar nuevamente los servicios

```bash
docker compose up -d
```

### Detener y eliminar los contenedores

```bash
docker compose down
```

Nota: El volumen de datos se conserva al ejecutar docker compose down, siempre que no se utilice la opción -v.

## 9. Persistencia de datos

La aplicación utiliza SQLite como sistema de almacenamiento.

La base de datos se encuentra configurada en:

```text
/data/tareas.db
```

Docker Compose utiliza un volumen para conservar la información de la aplicación.

Esto permite mantener los datos aunque se detenga o se reconstruya el contenedor, siempre que se conserve el volumen correspondiente.

## 10. Solución de problemas comunes

| Problema | Posible solución |
|---|---|
| Docker no responde | Abrir Docker Desktop y verificar que esté iniciado |
| El contenedor se reinicia | Consultar los logs con docker compose logs app |
| No abre localhost:3000 | Verificar que el contenedor esté activo y el puerto publicado |
| Error al construir la imagen | Revisar Dockerfile y dependencias |
| Error de conexión con SQLite | Revisar la configuración y el volumen de datos |
| El endpoint de salud no responde | Revisar los registros del servidor |

## 11. Procedimiento de actualización

Para actualizar la aplicación después de recibir cambios del repositorio:

```bash
git pull origin main
```

Reconstruir y levantar los servicios:

```bash
docker compose up -d --build
```

Verificar el estado:

```bash
docker compose ps
```

Consultar los registros:

```bash
docker compose logs --tail=100 app
```

## 12. Integración y despliegue continuo

El proyecto utiliza GitHub Actions para automatizar procesos de integración y despliegue.

### Integración continua (CI)

Se ejecutan las siguientes actividades:

- Descarga del repositorio.
- Configuración de Node.js.
- Instalación de dependencias.
- Ejecución de pruebas automatizadas.
- Análisis de código con ESLint.
- Construcción de la imagen Docker.

### Despliegue continuo (CD)

Se construye y publica la imagen Docker en GitHub Container Registry (GHCR).

Repositorio de imágenes:

```text
ghcr.io/jcbeltre/electiva-fi:latest
```

Los resultados de cada ejecución pueden consultarse desde la pestaña Actions del repositorio.

## 13. Buenas prácticas operativas

- Verificar Docker Desktop antes de iniciar la aplicación.
- Revisar los logs periódicamente.
- Ejecutar las pruebas antes de integrar cambios.
- Mantener actualizadas las dependencias.
- No compartir contraseñas ni tokens.
- Conservar los volúmenes de datos.
- Verificar los pipelines después de cada modificación.

## 14. Conclusión

Este manual proporciona los procedimientos básicos para operar y supervisar Electiva-Fi.

La utilización de Docker, SQLite, GitHub Actions y los mecanismos de monitoreo permite mantener un entorno de ejecución organizado, automatizado y más fácil de administrar.

---

**Proyecto:** Electiva-Fi  
**Asignatura:** Electiva I – Introducción a DevOps  
**Repositorio:** https://github.com/jcbeltre/Electiva-Fi  
**Institución:** Instituto Tecnológico de las Américas (ITLA)